import { Package, ShoppingBag } from 'lucide-react';

export default function TakeawayList({ orders, onNew, onOpen }) {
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

        {orders.map((order) => (
          <button
            key={order.id}
            onClick={() => onOpen(order.id)}
            className="relative p-5 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all border-2 bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-600 shadow-sm active:scale-95 h-36"
          >
            <div className="p-3 rounded-full bg-emerald-50 mb-1 text-emerald-500">
              <ShoppingBag size={22} />
            </div>
            <h3 className="font-bold text-sm text-center line-clamp-1">#{order.order_number}</h3>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{order.status}</p>
            <div className="absolute top-2 right-2 bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
              {order.items?.length || 0} items
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
