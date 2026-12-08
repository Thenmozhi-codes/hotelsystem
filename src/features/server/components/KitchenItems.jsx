import { Trash2 } from 'lucide-react';
import { useServerStore } from '../store';

const STATUS_BADGE = {
  preparing: 'bg-amber-100 text-amber-700',
  ready: 'bg-green-100 text-green-700 animate-pulse',
  ordered: 'bg-slate-100 text-slate-500',
};

/** Items already sent to the kitchen: price override + delete. */
export default function KitchenItems({ items }) {
  const startPriceEdit = useServerStore((s) => s.startPriceEdit);
  const askDelete = useServerStore((s) => s.askDelete);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3">
      <h3 className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Kitchen Items</h3>
      <div className="space-y-2">
        {items.map((item) => {
          const cancelled = item.status === 'cancelled';
          return (
            <div key={item.id} className={`flex flex-col text-sm border-b border-slate-100 pb-2 last:border-0 ${cancelled ? 'opacity-40' : ''}`}>
              <div className="flex justify-between items-start gap-2">
                <div className="flex gap-2 flex-1 min-w-0">
                  <span className="font-bold shrink-0">{item.quantity}x</span>
                  <span className={`${cancelled ? 'line-through text-danger' : 'text-slate-700'} truncate`}>{item.item_name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    disabled={cancelled}
                    onClick={() => startPriceEdit(item.id, parseFloat(item.unit_price))}
                    className="text-slate-600 hover:text-primary font-semibold transition-colors disabled:pointer-events-none text-xs"
                    title="Click to override price"
                  >
                    ₹{parseFloat(item.total_price).toFixed(2)}
                  </button>
                  {!cancelled && (
                    <button
                      onClick={() => askDelete(item.id)}
                      className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete item"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-1 ml-7 flex flex-col items-start gap-1">
                {item.special_instructions && (
                  <span className="text-[11px] text-danger/80 italic">* {item.special_instructions}</span>
                )}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${STATUS_BADGE[item.status] || 'bg-blue-100 text-blue-700'}`}>
                  {item.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
