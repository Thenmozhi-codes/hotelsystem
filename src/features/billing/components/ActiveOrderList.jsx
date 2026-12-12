import { tokenOf } from '../../../shared/lib/takeawayToken';
import { Lock } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { STATUS, statusOf } from '../../server/tableStatus';
import { isLockedByOther } from '../utils';

/** Left column of the cashier console: every active / billing order, with its status and a lock badge per table. */
export default function ActiveOrderList({ orders, tableById, userId, selectedId, onSelect }) {
  const now = useNow(30_000);
  return (
    <div className="flex max-h-48 w-full shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white md:max-h-none md:w-72">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h2 className="text-lg font-semibold text-slate-900">Open orders</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-semibold tabular-nums text-slate-600">{orders.length}</span>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-2">
        {orders.map((order) => {
          const table = order.table_id ? tableById.get(order.table_id) : null;
          const locked = isLockedByOther(table, userId);
          const selected = selectedId === order.id;
          const s = STATUS[statusOf(table ?? {}, order)];
          const mins = order.created_at ? Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000)) : null;
          return (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelect(order.id)}
              aria-pressed={selected}
              className={`relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-lg border py-2.5 pl-4 pr-3 text-left transition-colors ${
                selected ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${selected ? 'bg-accent' : 'bg-transparent'}`} />
              <div className="min-w-0 flex-1">
                <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold leading-tight text-slate-900">
                  {order.table_no ? order.table_no : `Takeaway ${tokenOf(order) ?? ''}`}
                  {locked && (
                    <span className="flex items-center gap-1 rounded-full bg-danger/10 px-2 py-0.5 text-xs font-semibold text-danger">
                      <Lock size={10} /> {table.locked_by_name?.split(' ')[0] || 'Waiter'}
                    </span>
                  )}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} aria-hidden="true" />
                  <span className="font-medium">{s.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate tabular-nums">{order.order_number}</span>
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-sm font-semibold text-slate-900">₹{parseFloat(order.total_amount).toFixed(0)}</p>
                {mins !== null && (
                  <p className={`text-xs font-semibold ${mins >= 45 ? 'text-danger' : mins >= 30 ? 'text-st-occupied' : 'text-slate-500'}`}>{mins} min</p>
                )}
              </div>
            </button>
          );
        })}
        {orders.length === 0 && <div className="p-8 text-center text-slate-400">No pending orders.</div>}
      </div>
    </div>
  );
}
