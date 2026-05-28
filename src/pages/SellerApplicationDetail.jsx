import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, Sprout, Calendar, User, Phone, Mail, FileText } from 'lucide-react';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={13} className="text-gray-500" />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm text-gray-800 font-medium mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function fmt(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function SellerApplicationDetail() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.sellerApplication(id)
      .then(setApp)
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleApprove(adminNotes) {
    await api.approveSellerApplication(id, adminNotes);
    setToast({ message: 'Application approved successfully', type: 'success' });
    setModal(null);
    setApp((prev) => ({ ...prev, status: 'APPROVED', reviewedAt: new Date().toISOString() }));
  }

  async function handleReject(adminNotes) {
    await api.rejectSellerApplication(id, adminNotes);
    setToast({ message: 'Application rejected', type: 'error' });
    setModal(null);
    setApp((prev) => ({ ...prev, status: 'REJECTED', reviewedAt: new Date().toISOString(), adminNotes }));
  }

  if (error) return (
    <div className="p-6 lg:p-8">
      <Link to="/sellers" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4">
        <ArrowLeft size={14} /> Back
      </Link>
      <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
        <AlertCircle size={15} /> {error}
      </div>
    </div>
  );

  if (!app) return <Spinner />;

  const isPending = app.status === 'PENDING';

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {modal === 'approve' && (
        <ConfirmModal
          title="Approve Application"
          description="This will approve the seller and grant them access to list products on the platform."
          confirmLabel="Approve Seller"
          danger={false}
          onConfirm={handleApprove}
          onClose={() => setModal(null)}
          withNotes
          notesPlaceholder="Add internal notes (optional)"
        />
      )}
      {modal === 'reject' && (
        <ConfirmModal
          title="Reject Application"
          description="The applicant will be notified that their application was not approved."
          confirmLabel="Reject Application"
          danger
          onConfirm={handleReject}
          onClose={() => setModal(null)}
          withNotes
          notesPlaceholder="Reason for rejection (optional)"
        />
      )}

      {/* Back */}
      <Link to="/sellers" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft size={14} /> Seller Applications
      </Link>

      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-green-500 to-emerald-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {(app.name || '?')[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{app.name || '—'}</h1>
            <p className="text-sm text-gray-400">Seller Application</p>
          </div>
        </div>
        <StatusBadge status={app.status} />
      </div>

      {/* Info Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <Sprout size={15} className="text-green-600" />
          <h2 className="text-sm font-semibold text-gray-900">Application Details</h2>
        </div>
        <InfoRow icon={User}     label="Full Name"      value={app.name} />
        <InfoRow icon={Mail}     label="Email"          value={app.email} />
        <InfoRow icon={Phone}    label="Phone"          value={app.phone || app.user?.phoneE164} />
        <InfoRow icon={Calendar} label="Applied On"     value={fmt(app.createdAt)} />
        <InfoRow icon={Calendar} label="Reviewed At"    value={fmt(app.reviewedAt)} />
        <InfoRow icon={User}     label="Reviewed By"    value={app.reviewedBy} />
        <InfoRow icon={FileText} label="Admin Notes"    value={app.adminNotes} />
      </div>

      {/* Linked user info */}
      {app.user && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <User size={15} className="text-blue-500" />
            <h2 className="text-sm font-semibold text-gray-900">Linked Account</h2>
          </div>
          <InfoRow icon={User}  label="Display Name" value={app.user.displayName} />
          <InfoRow icon={Mail}  label="Email"        value={app.user.email} />
          <InfoRow icon={Phone} label="Phone"        value={app.user.phoneE164} />
          <InfoRow icon={Calendar} label="Account Created" value={fmt(app.user.createdAt)} />
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setModal('approve')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <CheckCircle size={15} /> Approve
          </button>
          <button
            onClick={() => setModal('reject')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <XCircle size={15} /> Reject
          </button>
        </div>
      )}
    </div>
  );
}
