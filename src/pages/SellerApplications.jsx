import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sprout, AlertCircle, ArrowRight, Search } from 'lucide-react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';

const STATUSES = [
  { value: '',         label: 'All' },
  { value: 'PENDING',  label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function Avatar({ name }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 font-semibold text-xs flex items-center justify-center shrink-0">
      {initials}
    </div>
  );
}

export default function SellerApplications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const [search, setSearch] = useState('');

  const [allData, setAllData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.sellerApplications(status)
      .then(setAllData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [status]);

  const applications = allData?.applications ?? [];
  const filtered = search
    ? applications.filter(a => {
        const q = search.toLowerCase();
        return (a.name || '').toLowerCase().includes(q) ||
               (a.email || '').toLowerCase().includes(q) ||
               (a.phone || '').includes(q);
      })
    : applications;

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sprout size={16} className="text-green-600" />
            <p className="text-xs font-semibold text-green-600 uppercase tracking-widest">Applications</p>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Seller Applications</h1>
          {allData && (
            <p className="text-sm text-gray-400 mt-0.5">{allData.count ?? applications.length} total</p>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone…"
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white w-full sm:w-64"
          />
        </div>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUSES.map(({ value, label }) => (
          <button
            key={value || 'all'}
            onClick={() => setSearchParams(value ? { status: value } : {})}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              status === value
                ? 'bg-green-600 text-white border-green-600 shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2 mb-4">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Table */}
      {loading ? <Spinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Sprout size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-400">No applications found</p>
              <p className="text-xs text-gray-300 mt-1">Try changing the filter or search term</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-140">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/70">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Contact</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Applied</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Reviewed</th>
                    <th className="px-2 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app) => (
                    <tr key={app.id} className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={app.name} />
                          <div>
                            <p className="font-semibold text-gray-900">{app.name || '—'}</p>
                            <p className="text-xs text-gray-400">{app.email || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">{app.phone || app.user?.phoneE164 || '—'}</td>
                      <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(app.createdAt)}</td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(app.reviewedAt)}</td>
                      <td className="px-2 py-3.5">
                        <Link
                          to={`/sellers/${app.id}`}
                          className="inline-flex items-center gap-1 text-green-600 hover:text-green-700 text-xs font-semibold whitespace-nowrap"
                        >
                          Review <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
