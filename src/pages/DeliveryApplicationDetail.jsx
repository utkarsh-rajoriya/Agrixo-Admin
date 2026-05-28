import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-900">{value || '—'}</dd>
    </div>
  );
}

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN');
}

export default function DeliveryApplicationDetail() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.deliveryApplication(id)
      .then((d) => setApp(d.application || d.partner || d))
      .catch((e) => setError(e.message));
  }, [id]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function handleApprove() {
    await api.approveDeliveryApplication(id);
    showToast('Application approved');
    setModal(null);
    setApp((prev) => ({ ...prev, applicationStatus: 'APPROVED', status: 'APPROVED' }));
  }

  async function handleReject(reason) {
    await api.rejectDeliveryApplication(id, reason);
    showToast('Application rejected');
    setModal(null);
    setApp((prev) => ({ ...prev, applicationStatus: 'REJECTED', status: 'REJECTED' }));
  }

  if (error) return (
    <div className="p-8">
      <Link to="/delivery" className="text-green-600 text-sm hover:underline mb-4 inline-block">← Back</Link>
      <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>
    </div>
  );

  if (!app) return <Spinner />;

  const status = app.applicationStatus || app.status;
  const isPending = status === 'PENDING';

  return (
    <div className="p-8 max-w-3xl">
      {toast && (
        <div className="fixed top-4 right-4 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}

      {modal === 'approve' && (
        <ConfirmModal
          title="Approve Application"
          description="This will approve the delivery partner and allow them to receive deliveries."
          confirmLabel="Approve"
          confirmClass="bg-green-600 hover:bg-green-700"
          onConfirm={handleApprove}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'reject' && (
        <ConfirmModal
          title="Reject Application"
          description="The applicant will be notified that their application was rejected."
          confirmLabel="Reject"
          confirmClass="bg-red-600 hover:bg-red-700"
          onConfirm={handleReject}
          onClose={() => setModal(null)}
          withReason
        />
      )}

      <Link to="/delivery" className="text-green-600 text-sm hover:underline mb-6 inline-block">← Delivery Applications</Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{app.displayName || app.name || 'Delivery Application'}</h1>
          <p className="text-sm text-gray-500 mt-1">Applied {fmt(app.createdAt || app.appliedAt)}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Application Details</h2>
        <dl className="grid grid-cols-2 gap-4">
          <Field label="Phone" value={app.phoneE164 || app.phone} />
          <Field label="Email" value={app.email} />
          <Field label="Vehicle Type" value={app.vehicleType} />
          <Field label="Vehicle Number" value={app.vehicleNumber || app.vehiclePlate} />
          <Field label="Location" value={app.location || app.address} />
          <Field label="Licence Number" value={app.licenceNumber || app.drivingLicence} />
          <Field label="Reviewed By" value={app.reviewedBy} />
          <Field label="Reviewed At" value={fmt(app.reviewedAt)} />
          <Field label="Rejection Reason" value={app.rejectionReason || app.reason} />
        </dl>
      </div>

      {isPending && (
        <div className="flex gap-3">
          <button
            onClick={() => setModal('approve')}
            className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Approve
          </button>
          <button
            onClick={() => setModal('reject')}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}
