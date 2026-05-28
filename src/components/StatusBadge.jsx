const config = {
  PENDING:   { dot: 'bg-amber-400',  bg: 'bg-amber-50',  text: 'text-amber-700',  label: 'Pending' },
  APPROVED:  { dot: 'bg-emerald-400',bg: 'bg-emerald-50',text: 'text-emerald-700',label: 'Approved' },
  REJECTED:  { dot: 'bg-red-400',    bg: 'bg-red-50',    text: 'text-red-700',    label: 'Rejected' },
  ACTIVE:    { dot: 'bg-emerald-400',bg: 'bg-emerald-50',text: 'text-emerald-700',label: 'Active' },
  SUSPENDED: { dot: 'bg-gray-400',   bg: 'bg-gray-100',  text: 'text-gray-600',   label: 'Suspended' },
  COMPLETED: { dot: 'bg-blue-400',   bg: 'bg-blue-50',   text: 'text-blue-700',   label: 'Completed' },
};

export default function StatusBadge({ status }) {
  const c = config[status] || { dot: 'bg-gray-300', bg: 'bg-gray-50', text: 'text-gray-600', label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
