import { useNow } from '../../../shared/hooks/useNow';

const PENDING_STATUSES = ['ordered', 'preparing'];

function formatElapsed(ms) {
  const diff = Math.max(0, ms);
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours > 0 ? `${hours}h ` : ''}${mins}m`;
}

/** Small stat chips (taken at / elapsed / items / pending) for an existing order. */
export default function OrderStats({ order }) {
  const now = useNow(60_000);
  if (!order) return null;

  const items = order.items ?? [];
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const pendingItems = items.filter((i) => PENDING_STATUSES.includes(i.status)).reduce((sum, i) => sum + i.quantity, 0);
  const orderTime = new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const elapsed = order.created_at ? formatElapsed(now - new Date(order.created_at).getTime()) : '';

  return (
    <div className="w-full flex-1 justify-between items-center text-xs gap-2 mt-3 space-x-1">
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Taken At:</span> <span className="text-blue-400 font-semibold">{orderTime}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Elapsed:</span> <span className="text-amber-400 font-semibold">{elapsed}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Total Items:</span> <span className="text-white font-semibold">{totalItems}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Pending:</span> <span className="text-rose-400 font-semibold">{pendingItems}</span>
      </span>
    </div>
  );
}
