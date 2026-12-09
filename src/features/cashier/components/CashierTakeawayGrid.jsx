import { Plus } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';

export default function CashierTakeawayGrid({ orders, onNew, onOpen }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-900">Takeaway orders</h2>
        <p className="text-sm text-slate-500">{orders.length} open order{orders.length === 1 ? '' : 's'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
        <button
          type="button"
          onClick={onNew}
          className="flex h-36 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl bg-accent p-4 text-base font-semibold text-slate-900 transition hover:brightness-95 active:scale-[0.98]"
        >
          <Plus size={28} strokeWidth={2.2} />
          New takeaway
        </button>

        {orders.map((order) => (
          <button
            key={order.id}
            type="button"
            onClick={() => onOpen(order.id)}
            className="flex h-36 cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-slate-400 active:scale-[0.98]"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xl font-semibold tabular-nums text-slate-900">#{order.order_number}</h3>
                <Badge tone="primary" className="capitalize">{order.status}</Badge>
              </div>
              <p className="text-sm text-slate-500">{order.items?.length || 0} items</p>
            </div>
            <span className="flex items-center gap-1 text-sm font-semibold text-slate-700"><Plus size={14} /> Add more items</span>
          </button>
        ))}
      </div>
    </div>
  );
}
