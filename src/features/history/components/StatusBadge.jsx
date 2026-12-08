const STYLES = {
  paid: ['Paid', 'bg-emerald-100 text-emerald-700'],
  partial: ['Partial', 'bg-blue-100 text-blue-700'],
  pending: ['Pending', 'bg-amber-100 text-amber-700'],
};

export default function StatusBadge({ status }) {
  const style = STYLES[status];
  if (!style) return <span className="text-slate-300">—</span>;
  return <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${style[1]}`}>{style[0]}</span>;
}
