import { useEffect, useState } from 'react';
import { Users as UsersIcon, Search, AlertCircle, Sprout, Truck } from 'lucide-react';
import { api } from '../lib/api';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 20;

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function UserAvatar({ name, avatarUrl }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  if (avatarUrl) {
    return <img src={avatarUrl} alt={name} className="w-9 h-9 rounded-full object-cover shrink-0" />;
  }
  return (
    <div className="w-9 h-9 rounded-full bg-linear-to-br from-green-400 to-emerald-600 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-sm">
      {initials}
    </div>
  );
}

export default function Users() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.users(page, PAGE_SIZE)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  const allUsers = data?.users ?? [];
  const users = search
    ? allUsers.filter((u) => {
        const q = search.toLowerCase();
        return (
          (u.displayName || '').toLowerCase().includes(q) ||
          (u.phoneE164 || '').includes(q) ||
          (u.email || '').toLowerCase().includes(q)
        );
      })
    : allUsers;

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1;

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim());
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <UsersIcon size={16} className="text-gray-600" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Accounts</p>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          {data && <p className="text-sm text-gray-400 mt-0.5">{data.total} total registered users</p>}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, phone, email…"
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white w-full sm:w-64"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors shrink-0">
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setSearchInput(''); }}
              className="px-3 py-2 border border-gray-200 text-gray-500 text-sm rounded-xl hover:bg-gray-50 shrink-0"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2 mb-4">
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {loading ? <Spinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <UsersIcon size={36} className="text-gray-200 mb-3" />
              <p className="text-sm font-medium text-gray-400">No users found</p>
              <p className="text-xs text-gray-300 mt-1">Try a different search term</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-140">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/70">
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Access</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">KYC</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                      <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={user.displayName} avatarUrl={user.avatarUrl} />
                            <div>
                              <p className="font-semibold text-gray-900">{user.displayName || '—'}</p>
                              <p className="text-xs text-gray-400">{user.email || user.firebaseUid?.slice(0, 12) + '…' || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs font-mono">{user.phoneE164 || '—'}</td>
                        {/* Self-declared role from signup */}
                        <td className="px-5 py-3.5">
                          {user.role === 'farmer' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full">
                              <Sprout size={10} /> Farmer
                            </span>
                          ) : user.role === 'deliverer' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-full">
                              <Truck size={10} /> Deliverer
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">
                              Customer
                            </span>
                          )}
                        </td>
                        {/* Access badges from approved applications */}
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {user.hasSeller && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full">
                                <Sprout size={10} /> Seller
                              </span>
                            )}
                            {user.hasDeliveryPartner && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-50 text-violet-700 text-xs font-medium rounded-full">
                                <Truck size={10} /> Delivery
                              </span>
                            )}
                            {!user.hasSeller && !user.hasDeliveryPartner && (
                              <span className="text-xs text-gray-300">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          {user.isKycVerified ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Verified
                            </span>
                          ) : user.isNewUser ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Pending
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" /> —
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {user.isActive ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" /> Deleted
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-gray-400 text-xs">{fmt(user.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                total={data?.total}
                pageSize={PAGE_SIZE}
                onPage={(p) => { setPage(p); setSearch(''); setSearchInput(''); }}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
