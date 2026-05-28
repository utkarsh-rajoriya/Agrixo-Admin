import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';

const STATUS_OPTIONS = ['', 'PENDING', 'APPROVED', 'REJECTED'];

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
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
    api.kycList(status, page)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status, page]);

  const submissions = data?.submissions ?? data?.kycs ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">KYC Submissions</h1>
        <p className="text-sm text-gray-500 mt-1">Verify user identity documents</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setSearchParams(s ? { status: s, page: '1' } : { page: '1' })}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              status === s
                ? 'bg-green-600 text-white border-green-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

      {!loading && !error && (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {submissions.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">No KYC submissions found</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left">
                    <th className="px-5 py-3 font-medium text-gray-600">User</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Document Type</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Status</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Submitted</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Reviewed</th>
                    <th className="px-5 py-3 font-medium text-gray-600"></th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((kyc) => {
                    const user = kyc.user || {};
                    return (
                      <tr key={kyc.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-900">{user.displayName || '—'}</p>
                          <p className="text-xs text-gray-400">{user.phoneE164 || '—'}</p>
                        </td>
                        <td className="px-5 py-3 text-gray-600">
                          {(kyc.documentType || '').replace(/_/g, ' ')}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={kyc.status} />
                        </td>
                        <td className="px-5 py-3 text-gray-400">{fmt(kyc.submittedAt || kyc.createdAt)}</td>
                        <td className="px-5 py-3 text-gray-400">{fmt(kyc.reviewedAt)}</td>
                        <td className="px-5 py-3">
                          <Link
                            to={`/kyc/${kyc.id}`}
                            className="text-green-600 hover:text-green-700 font-medium"
                          >
                            Review →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={(p) => setSearchParams({ status, page: String(p) })} />
        </>
      )}
    </div>
  );
}
