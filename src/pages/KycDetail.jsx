import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, ShieldCheck, Calendar, User, Phone, Mail, FileText, ExternalLink } from 'lucide-react';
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

function DocImage({ label, url }) {
  if (!url) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <a href={url} target="_blank" rel="noreferrer" className="group block relative">
        <img
          src={url}
          alt={label}
          className="w-full rounded-xl border border-gray-200 object-cover max-h-52 group-hover:brightness-95 transition-all"
        />
        <div className="absolute inset-0 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/10 transition-all">
          <div className="bg-white rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-md text-xs font-semibold text-gray-700">
            <ExternalLink size={12} /> Open full size
          </div>
        </div>
      </a>
    </div>
  );
}

function fmt(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const DOC_LABELS = {
  ID_CARD: 'ID Card',
  PASSPORT: 'Passport',
  DRIVING_LICENCE: 'Driving Licence',
  PAN_CARD: 'PAN Card',
};

export default function KycDetail() {
  const { id } = useParams();
  const [kyc, setKyc] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // Backend returns flat object (not wrapped in { kyc: ... })
    api.kycDetail(id)
      .then(setKyc)
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleApprove() {
    await api.kycReview(id, 'APPROVE');
    setToast({ message: 'KYC approved — user is now verified', type: 'success' });
    setModal(null);
    setKyc((prev) => ({ ...prev, status: 'APPROVED', reviewedAt: new Date().toISOString() }));
  }

  async function handleReject(notes) {
    await api.kycReview(id, 'REJECT', notes);
    setToast({ message: 'KYC rejected', type: 'error' });
    setModal(null);
    setKyc((prev) => ({ ...prev, status: 'REJECTED', adminNotes: notes, reviewedAt: new Date().toISOString() }));
  }

  if (error) return (
    <div className="p-6 lg:p-8">
      <Link to="/kyc" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4">
        <ArrowLeft size={14} /> Back
      </Link>
      <div className="bg-red-50 border border-red-100 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
        <AlertCircle size={15} /> {error}
      </div>
    </div>
  );

  if (!kyc) return <Spinner />;

  const user = kyc.user || {};
  const isPending = kyc.status === 'PENDING';

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {modal === 'approve' && (
        <ConfirmModal
          title="Approve KYC"
          description="This will mark the user's identity as verified. The user will be notified."
          confirmLabel="Approve KYC"
          danger={false}
          onConfirm={handleApprove}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'reject' && (
        <ConfirmModal
          title="Reject KYC"
          description="The user will need to resubmit their documents. They will be notified."
          confirmLabel="Reject KYC"
          danger
          onConfirm={handleReject}
          onClose={() => setModal(null)}
          withNotes
          notesPlaceholder="Reason for rejection (optional, shown to user)"
        />
      )}

      <Link to="/kyc" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <ArrowLeft size={14} /> KYC Submissions
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {(user.displayName || '?')[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{user.displayName || '—'}</h1>
            <p className="text-sm text-gray-400">
              {DOC_LABELS[kyc.documentType] || kyc.documentType} · KYC Submission
            </p>
          </div>
        </div>
        <StatusBadge status={kyc.status} />
      </div>

      {/* User info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <User size={15} className="text-blue-500" />
          <h2 className="text-sm font-semibold text-gray-900">User Info</h2>
        </div>
        <InfoRow icon={User}     label="Display Name" value={user.displayName} />
        <InfoRow icon={Mail}     label="Email"        value={user.email} />
        <InfoRow icon={Phone}    label="Phone"        value={user.phoneE164} />
      </div>

      {/* Submission info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck size={15} className="text-blue-600" />
          <h2 className="text-sm font-semibold text-gray-900">Submission Details</h2>
        </div>
        <InfoRow icon={FileText}  label="Document Type" value={DOC_LABELS[kyc.documentType] || kyc.documentType} />
        <InfoRow icon={Calendar}  label="Submitted At"  value={fmt(kyc.submittedAt)} />
        <InfoRow icon={Calendar}  label="Reviewed At"   value={fmt(kyc.reviewedAt)} />
        <InfoRow icon={User}      label="Reviewed By"   value={kyc.reviewedBy} />
        <InfoRow icon={FileText}  label="Admin Notes"   value={kyc.adminNotes} />
      </div>

      {/* Document images */}
      {(kyc.frontImageUrl || kyc.backImageUrl) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={15} className="text-gray-500" />
            <h2 className="text-sm font-semibold text-gray-900">Identity Documents</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <DocImage label="Front Side" url={kyc.frontImageUrl} />
            <DocImage label="Back Side"  url={kyc.backImageUrl} />
          </div>
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setModal('approve')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <CheckCircle size={15} /> Approve KYC
          </button>
          <button
            onClick={() => setModal('reject')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <XCircle size={15} /> Reject KYC
          </button>
        </div>
      )}
    </div>
  );
}
