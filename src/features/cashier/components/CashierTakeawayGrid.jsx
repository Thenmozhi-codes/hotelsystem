import { Package, Plus } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';

export default function CashierTakeawayGrid({ orders, onNew, onOpen }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-900">Takeaway Orders</h2>
        <p className="text-sm text-slate-500">{orders.length} open order{orders.length === 1 ? '' : 's'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
        <button
          type="button"
          onClick={onNew}
          className="flex h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl bg-gradient-to-br from-primary to-primary-hover p-4 text-base font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl active:scale-[0.98]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15"><Package size={24} /></span>
          New Takeaway
        </button>

        {orders.map((order) => (
          <button
            key={order.id}
            type="button"
            onClick={() => onOpen(order.id)}
            className="flex h-36 cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md active:scale-[0.98]"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-slate-900">#{order.order_number}</h3>
                <Badge tone="primary" className="uppercase">{order.status}</Badge>
              </div>
              <p className="text-xs text-slate-500">{order.items?.length || 0} items</p>
            </div>
            <span className="flex items-center gap-1 text-xs font-bold text-primary"><Plus size={13} /> Add more items</span>
          </button>
        ))}
      </div>
    </div>
  );
}
