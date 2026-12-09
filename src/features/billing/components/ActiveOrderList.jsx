import { Lock, ReceiptText } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { isLockedByOther } from '../utils';

/** Left column of the cashier console: every active / billing order, with a lock badge per table. */
export default function ActiveOrderList({ orders, tableById, userId, selectedId, onSelect }) {
  const now = useNow(30_000);
  return (
    <div className="w-full max-h-48 md:max-h-none md:w-60 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden shrink-0">
      <div className="px-4 py-3 border-b border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <ReceiptText size={20} className="text-orange-600" /> Active Orders
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {orders.map((order) => {
          const table = order.table_id ? tableById.get(order.table_id) : null;
          const locked = isLockedByOther(table, userId);
          const selected = selectedId === order.id;
          return (
            <button
              key={order.id}
              onClick={() => onSelect(order.id)}
              className={`w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between
                ${selected
                  ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500'
                  : 'bg-white border-slate-200 hover:border-orange-300 hover:bg-slate-50'}
                ${locked ? 'border-l-4 border-l-red-400' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2 flex-wrap">
                  {order.table_no ? order.table_no : 'Takeaway'}
                  {locked && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      <Lock size={10} /> {table.locked_by_name?.split(' ')[0] || 'Waiter'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500">{order.order_number}</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-base font-extrabold text-slate-900">₹{parseFloat(order.total_amount).toFixed(0)}</p>
                {order.created_at && (() => {
                  const mins = Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000));
                  return <p className={`text-xs font-bold ${mins >= 45 ? 'text-red-600' : mins >= 30 ? 'text-amber-600' : 'text-slate-500'}`}>{mins} min</p>;
                })()}
              </div>
            </button>
          );
        })}
        {orders.length === 0 && <div className="p-8 text-center text-slate-400">No active orders found.</div>}
      </div>
    </div>
  );
}
