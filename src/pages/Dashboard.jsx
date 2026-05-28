import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Sprout, Truck, ShoppingBag, Package,
  AlertCircle, TrendingUp, ArrowRight,
} from 'lucide-react';
import { api } from '../lib/api';
import Spinner from '../components/Spinner';

function StatCard({ label, value, icon: Icon, iconBg, iconColor, to, badge, badgeColor }) {
  const content = (
    <div className={`bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group ${to ? 'cursor-pointer' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
        {badge != null && badge > 0 && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badgeColor || 'bg-amber-100 text-amber-700'}`}>
            {badge} pending
          </span>
        )}
        {to && (
          <ArrowRight size={14} className="text-gray-300 group-hover:text-green-500 transition-colors mt-1" />
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 tabular-nums">{value ?? '—'}</p>
      <p className="text-sm text-gray-400 mt-0.5 font-medium">{label}</p>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.stats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return (
    <div className="p-6 lg:p-8">
      <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
        <AlertCircle size={16} /> {error}
      </div>
    </div>
  );

  if (!stats) return <Spinner />;

  const pendingSellers = stats.pendingSellerApplications ?? 0;
  const pendingDelivery = stats.pendingDeliveryApplications ?? 0;
  const totalPending = pendingSellers + pendingDelivery;

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp size={18} className="text-green-600" />
          <p className="text-xs font-semibold text-green-600 uppercase tracking-widest">Overview</p>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Platform Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Pending alerts */}
      {totalPending > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle size={16} className="text-amber-600" />
            <p className="text-sm font-semibold text-amber-800">Action Required</p>
          </div>
          <div className="space-y-2">
            {pendingSellers > 0 && (
              <Link to="/sellers?status=PENDING" className="flex items-center justify-between bg-white border border-amber-100 rounded-xl px-4 py-2.5 hover:border-amber-300 transition-colors group">
                <span className="text-sm text-gray-700">
                  <span className="font-semibold text-amber-700">{pendingSellers}</span> seller application{pendingSellers > 1 ? 's' : ''} awaiting review
                </span>
                <ArrowRight size={14} className="text-gray-300 group-hover:text-amber-500" />
              </Link>
            )}
            {pendingDelivery > 0 && (
              <Link to="/delivery?status=PENDING" className="flex items-center justify-between bg-white border border-amber-100 rounded-xl px-4 py-2.5 hover:border-amber-300 transition-colors group">
                <span className="text-sm text-gray-700">
                  <span className="font-semibold text-amber-700">{pendingDelivery}</span> delivery application{pendingDelivery > 1 ? 's' : ''} awaiting review
                </span>
                <ArrowRight size={14} className="text-gray-300 group-hover:text-amber-500" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total Users"    value={stats.totalUsers}            icon={Users}       iconBg="bg-blue-50"    iconColor="text-blue-600" />
        <StatCard label="Active Sellers" value={stats.totalSellers}          icon={Sprout}      iconBg="bg-green-50"   iconColor="text-green-600" />
        <StatCard label="Delivery Partners" value={stats.totalDeliveryPartners} icon={Truck}   iconBg="bg-purple-50"  iconColor="text-purple-600" />
        <StatCard label="Total Orders"   value={stats.totalOrders}           icon={ShoppingBag} iconBg="bg-orange-50"  iconColor="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Products" value={stats.totalProducts}
          icon={Package} iconBg="bg-teal-50" iconColor="text-teal-600" to="/sellers" />
        <StatCard label="Pending Seller Apps" value={pendingSellers}
          icon={Sprout} iconBg="bg-amber-50" iconColor="text-amber-600"
          to="/sellers?status=PENDING"
          badge={pendingSellers} badgeColor="bg-amber-100 text-amber-700" />
        <StatCard label="Pending Delivery Apps" value={pendingDelivery}
          icon={Truck} iconBg="bg-amber-50" iconColor="text-amber-600"
          to="/delivery?status=PENDING"
          badge={pendingDelivery} badgeColor="bg-amber-100 text-amber-700" />
      </div>
    </div>
  );
}
