import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';

const STATUSES = [
  { value: '',         label: 'All' },
  { value: 'PENDING',  label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

const PAGE_SIZE = 20;

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function DocTypeBadge({ type }) {
  const labels = {
    ID_CARD: 'ID Card',
    PASSPORT: 'Passport',
    DRIVING_LICENCE: 'Driving Licence',
    PAN_CARD: 'PAN Card',
  };
  return (
    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium">
      {labels[type] || type}
    </span>
  );
}

export default function KycSubmissions() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.kycList(status, page, PAGE_SIZE)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status, page]);

  const submissions = data?.submissions ?? [];
  // Backend returns total + pageSize — compute totalPages here
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1;

  function setPage(p) {
    setSearchParams(status ? { status, page: String(p) } : { page: String(p) });
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck size={16} className="text-blue-600" />
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest">Verification</p>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">KYC Submissions</h1>
        {data && <p className="text-sm text-gray-400 mt-0.5">{data.total} total submissions</p>}
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUSES.map(({ value, label }) => (
          <button
            key={value || 'all'}
            onClick={() => setSearchParams(value ? { status: value, page: '1' } : { page: '1' })}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              status === value
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2 mb-4">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {loading ? <Spinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {submissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ShieldCheck size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-400">No KYC submissions found</p>
              <p className="text-xs text-gray-300 mt-1">Try changing the status filter</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-140">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/70">
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Document</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Submitted</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Reviewed</th>
                      <th className="px-2 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((kyc) => {
                      const user = kyc.user || {};
                      return (
                        <tr key={kyc.id} className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs flex items-center justify-center shrink-0">
                                {(user.displayName || '?')[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{user.displayName || '—'}</p>
                                <p className="text-xs text-gray-400">{user.phoneE164 || user.email || '—'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <DocTypeBadge type={kyc.documentType} />
                          </td>
                          <td className="px-5 py-3.5"><StatusBadge status={kyc.status} /></td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(kyc.submittedAt)}</td>
                          <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(kyc.reviewedAt)}</td>
                          <td className="px-2 py-3.5">
                            <Link
                              to={`/kyc/${kyc.id}`}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs font-semibold whitespace-nowrap"
                            >
                              Review <ArrowRight size={12} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                total={data?.total}
                pageSize={PAGE_SIZE}
                onPage={setPage}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
