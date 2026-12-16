import { useNow } from '../../../shared/hooks/useNow';

const PENDING_STATUSES = ['ordered', 'preparing'];

function formatElapsed(ms) {
  const diff = Math.max(0, ms);
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
}

/**
 * Four small stat tiles (taken at / elapsed / items / pending) for an existing order.
 * Label on top, value below. They sit 2 x 2 in a narrow cart and 4 in a row when the cart is wide enough
 * (container query on the cart panel), so nothing is ever cut off.
 */
export default function OrderStats({ order }) {
  const now = useNow(60_000);
  if (!order) return null;

  const items = order.items ?? [];
  const live = items.filter((i) => i.status !== 'cancelled');
  const totalItems = live.reduce((sum, i) => sum + Number(i.quantity), 0);
  const pendingItems = live.filter((i) => PENDING_STATUSES.includes(i.status)).reduce((sum, i) => sum + Number(i.quantity), 0);
  const orderTime = order.created_at ? new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '--';
  const elapsed = order.created_at ? formatElapsed(now - new Date(order.created_at).getTime()) : '--';

  const tiles = [
    ['Taken at', orderTime, 'text-sky-300'],
    ['Elapsed', elapsed, 'text-amber-300'],
    ['Items', totalItems, 'text-white'],
    ['Pending', pendingItems, pendingItems > 0 ? 'text-rose-300' : 'text-emerald-300'],
  ];

  return (
    <div className="mt-2.5 grid grid-cols-2 gap-1.5 @sm:grid-cols-4">
      {tiles.map(([label, value, tone]) => (
        <div key={label} className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-white/[0.08] px-2.5 py-1.5 ring-1 ring-white/10 @sm:block @sm:text-center">
          <span className="truncate text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</span>
          <span className={`block truncate text-sm font-bold tabular-nums ${tone}`}>{value}</span>
        </div>
      ))}
    </div>
  );
}
