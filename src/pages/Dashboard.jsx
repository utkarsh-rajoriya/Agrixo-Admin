import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import Spinner from '../components/Spinner';

function StatCard({ label, value, icon, to, accent }) {
  const card = (
    <div className={`bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow ${to ? 'cursor-pointer' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-2xl">{icon}</span>
        {accent && (
          <span className="text-xs font-medium bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
            Needs review
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.stats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>
      </div>
    );
  }

  if (!stats) return <Spinner />;

  const pendingSellers = stats.pendingSellerApplications ?? 0;
  const pendingDelivery = stats.pendingDeliveryApplications ?? 0;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Platform overview</p>
      </div>

      {/* Alerts */}
      {(pendingSellers > 0 || pendingDelivery > 0) && (
        <div className="mb-6 space-y-2">
          {pendingSellers > 0 && (
            <Link to="/sellers?status=PENDING" className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-xl text-sm hover:bg-yellow-100 transition-colors">
              <span>⚠️</span>
              <span>{pendingSellers} seller application{pendingSellers > 1 ? 's' : ''} waiting for review</span>
              <span className="ml-auto text-yellow-600">Review →</span>
            </Link>
          )}
          {pendingDelivery > 0 && (
            <Link to="/delivery?status=PENDING" className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-xl text-sm hover:bg-yellow-100 transition-colors">
              <span>⚠️</span>
              <span>{pendingDelivery} delivery application{pendingDelivery > 1 ? 's' : ''} waiting for review</span>
              <span className="ml-auto text-yellow-600">Review →</span>
            </Link>
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        <StatCard icon="👥" label="Total Users" value={stats.totalUsers} />
        <StatCard icon="🌾" label="Total Sellers" value={stats.totalSellers} />
        <StatCard icon="🚚" label="Delivery Partners" value={stats.totalDeliveryPartners} />
        <StatCard icon="📦" label="Total Orders" value={stats.totalOrders} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard icon="📋" label="Total Products" value={stats.totalProducts} to="/sellers" />
        <StatCard
          icon="🌾"
          label="Pending Seller Apps"
          value={pendingSellers}
          to="/sellers?status=PENDING"
          accent={pendingSellers > 0}
        />
        <StatCard
          icon="🚚"
          label="Pending Delivery Apps"
          value={pendingDelivery}
          to="/delivery?status=PENDING"
          accent={pendingDelivery > 0}
        />
      </div>
    </div>
  );
}
