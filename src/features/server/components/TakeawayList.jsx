import { tokenOf } from '../../../shared/lib/takeawayToken';
import { Banknote, Package, ShoppingBag } from 'lucide-react';

export default function TakeawayList({ orders, onNew, onOpen, onPay }) {
  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-bold text-slate-800">Takeaway Orders</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        <button
          onClick={onNew}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white p-5 rounded-2xl font-bold text-base flex flex-col items-center justify-center gap-3 shadow-lg shadow-emerald-600/30 hover:shadow-xl active:scale-95 transition-all h-36"
        >
          <Package size={28} />
          New Takeaway
        </button>

        {[...orders].sort((a, b) => (a.token_no ?? 0) - (b.token_no ?? 0)).map((order) => (
          <div key={order.id} className="relative flex h-36 flex-col overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => onOpen(order.id)}
              className={`relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 p-3 text-slate-700 transition-all active:bg-emerald-50 ${onPay ? 'pb-1' : ''}`}
            >
              <div className="rounded-full bg-emerald-50 p-2.5 text-emerald-500">
                <ShoppingBag size={20} />
              </div>
              <h3 className="line-clamp-1 text-center text-2xl font-black tabular-nums">{tokenOf(order) ?? `#${order.order_number}`}</h3>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{order.status}</p>
              <div className="absolute right-2 top-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">
                {order.items?.length || 0} items
              </div>
            </button>
            {onPay && (
              <button type="button" onClick={() => onPay(order)} className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 bg-slate-900 text-sm font-bold text-white active:bg-slate-700">
                <Banknote size={18} /> Pay
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
