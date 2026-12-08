import { ChevronRight, Lock, ReceiptText } from 'lucide-react';
import { isLockedByOther } from '../utils';

/** Left column of the cashier console: every active / billing order, with a lock badge per table. */
export default function ActiveOrderList({ orders, tableById, userId, selectedId, onSelect }) {
  return (
    <div className="w-full md:w-1/3 lg:w-1/4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden shrink-0">
      <div className="p-4 bg-slate-900 text-white border-b border-slate-800">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ReceiptText size={20} className="text-emerald-400" /> Active Orders
        </h2>
        <p className="text-xs text-slate-400 mt-1">Select an order to bill</p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {orders.map((order) => {
          const table = order.table_id ? tableById.get(order.table_id) : null;
          const locked = isLockedByOther(table, userId);
          const selected = selectedId === order.id;
          return (
            <button
              key={order.id}
              onClick={() => onSelect(order.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between
                ${selected
                  ? 'bg-emerald-50 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                  : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'}
                ${locked ? 'border-l-4 border-l-red-400' : ''}`}
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 flex-wrap">
                  {order.table_no ? `Table ${order.table_no}` : 'Takeaway'}
                  {locked && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      <Lock size={10} /> {table.locked_by_name?.split(' ')[0] || 'Waiter'}
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Order #{order.order_number}</p>
                <div className="mt-2 text-sm font-semibold text-emerald-600">₹{parseFloat(order.total_amount).toFixed(2)}</div>
              </div>
              <ChevronRight size={20} className={selected ? 'text-emerald-500' : 'text-slate-400'} />
            </button>
          );
        })}
        {orders.length === 0 && <div className="p-8 text-center text-slate-400">No active orders found.</div>}
      </div>
    </div>
  );
}
