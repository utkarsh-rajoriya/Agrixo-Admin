import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Users() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.users(page)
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
  const totalPages = data?.totalPages ?? 1;

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput.trim());
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-1">
            {data?.total != null ? `${data.total} total users` : 'Platform users'}
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, phone…"
            className="border border-gray-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setSearchInput(''); }}
              className="px-3 py-2 border border-gray-200 text-gray-500 text-sm rounded-lg hover:bg-gray-50"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {loading && <Spinner />}
      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

      {!loading && !error && (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {users.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">No users found</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left">
                    <th className="px-5 py-3 font-medium text-gray-600">User</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Phone</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Role</th>
                    <th className="px-5 py-3 font-medium text-gray-600">Joined</th>
                    <th className="px-5 py-3 font-medium text-gray-600">KYC</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold text-xs">
                              {(user.displayName || '?')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{user.displayName || '—'}</p>
                            <p className="text-xs text-gray-400">{user.email || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{user.phoneE164 || '—'}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                          {user.role || 'BUYER'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-400">{fmt(user.createdAt)}</td>
                      <td className="px-5 py-3">
                        {user.kyc ? (
                          <span className={`text-xs font-medium ${
                            user.kyc.status === 'APPROVED' ? 'text-green-600' :
                            user.kyc.status === 'PENDING' ? 'text-yellow-600' :
                            'text-red-500'
                          }`}>
                            {user.kyc.status}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
