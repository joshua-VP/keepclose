const LABELS = { ok: 'Fine', soon: 'Due soon', overdue: 'Overdue' };

export default function StatusBadge({ status }) {
  if (!LABELS[status]) return null;
  return <span className={`badge badge-${status}`}>{LABELS[status]}</span>;
}
