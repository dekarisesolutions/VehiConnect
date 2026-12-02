import { QR_STATUS } from '../data/qrStore';

const STATUS_META = {
  [QR_STATUS.ACTIVE]: {
    label: 'Active',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  },
  [QR_STATUS.PENDING]: {
    label: 'Pending',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  },
  [QR_STATUS.DISABLED]: {
    label: 'Disabled',
    dot: 'bg-rose-500',
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    dot: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
