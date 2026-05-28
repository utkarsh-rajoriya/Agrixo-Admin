import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN');
}

function DocImage({ label, url }) {
  if (!url) return null;
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">{label}</p>
      <a href={url} target="_blank" rel="noreferrer" className="block">
        <img
          src={url}
          alt={label}
          className="w-full max-w-xs rounded-xl border border-gray-200 object-cover hover:opacity-90 transition-opacity"
        />
        <p className="text-xs text-green-600 mt-1 hover:underline">Open full size ↗</p>
      </a>
    </div>
  );
}

export default function KycDetail() {
  const { id } = useParams();
  const [kyc, setKyc] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.kycDetail(id)
      .then((d) => setKyc(d.kyc || d))
      .catch((e) => setError(e.message));
  }, [id]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function handleApprove() {
    await api.kycReview(id, 'APPROVE');
    showToast('KYC approved');
    setModal(null);
    setKyc((prev) => ({ ...prev, status: 'APPROVED', reviewedAt: new Date().toISOString() }));
  }

  async function handleReject(notes) {
    await api.kycReview(id, 'REJECT', notes);
    showToast('KYC rejected');
    setModal(null);
    setKyc((prev) => ({ ...prev, status: 'REJECTED', reviewerNotes: notes, reviewedAt: new Date().toISOString() }));
  }

  if (error) return (
    <div className="p-8">
      <Link to="/kyc" className="text-green-600 text-sm hover:underline mb-4 inline-block">← Back</Link>
      <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>
    </div>
  );

  if (!kyc) return <Spinner />;

  const user = kyc.user || {};
  const isPending = kyc.status === 'PENDING';

  return (
    <div className="p-8 max-w-3xl">
      {toast && (
        <div className="fixed top-4 right-4 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {modal === 'approve' && (
        <ConfirmModal
          title="Approve KYC"
          description="This will mark the user's identity as verified."
          confirmLabel="Approve"
          confirmClass="bg-green-600 hover:bg-green-700"
          onConfirm={handleApprove}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'reject' && (
        <ConfirmModal
          title="Reject KYC"
          description="The user will need to resubmit their documents."
          confirmLabel="Reject"
          confirmClass="bg-red-600 hover:bg-red-700"
          onConfirm={handleReject}
          onClose={() => setModal(null)}
          withReason
        />
      )}

      <Link to="/kyc" className="text-green-600 text-sm hover:underline mb-6 inline-block">← KYC Submissions</Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user.displayName || 'KYC Submission'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {(kyc.documentType || '').replace(/_/g, ' ')} · Submitted {fmt(kyc.submittedAt || kyc.createdAt)}
          </p>
        </div>
        <StatusBadge status={kyc.status} />
      </div>

      {/* User Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">User Info</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Phone</dt>
            <dd className="mt-0.5 text-gray-900">{user.phoneE164 || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Email</dt>
            <dd className="mt-0.5 text-gray-900">{user.email || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Document Type</dt>
            <dd className="mt-0.5 text-gray-900">{(kyc.documentType || '').replace(/_/g, ' ') || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-400 uppercase tracking-wide">Reviewed At</dt>
            <dd className="mt-0.5 text-gray-900">{fmt(kyc.reviewedAt)}</dd>
          </div>
          {kyc.reviewedBy && (
            <div>
              <dt className="text-xs text-gray-400 uppercase tracking-wide">Reviewed By</dt>
              <dd className="mt-0.5 text-gray-900">{kyc.reviewedBy}</dd>
            </div>
          )}
          {kyc.reviewerNotes && (
            <div className="col-span-2">
              <dt className="text-xs text-gray-400 uppercase tracking-wide">Reviewer Notes</dt>
              <dd className="mt-0.5 text-gray-900">{kyc.reviewerNotes}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Documents */}
      {(kyc.frontImageUrl || kyc.backImageUrl) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Documents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DocImage label="Front" url={kyc.frontImageUrl} />
            <DocImage label="Back" url={kyc.backImageUrl} />
          </div>
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex gap-3">
          <button
            onClick={() => setModal('approve')}
            className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Approve KYC
          </button>
          <button
            onClick={() => setModal('reject')}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Reject KYC
          </button>
        </div>
      )}
    </div>
  );
}
