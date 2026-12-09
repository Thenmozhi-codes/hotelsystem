import { Trash2 } from 'lucide-react';

/** Order lines with price override + delete. Both are disabled while the table is locked by someone else. */
export default function BillingItems({ items, locked, onEditPrice, onDelete }) {
  return (
    <div className="mb-3">
      <div className="border-b border-dashed border-slate-300 pb-2 flex justify-between items-center">
        <h3 className="font-bold text-slate-800">Order Items</h3>
        <span className="text-xs text-slate-500">{items.length} items</span>
      </div>
      <div className="divide-y divide-dashed divide-slate-200">
        {items.map((item) => {
          const cancelled = item.status === 'cancelled';
          return (
            <div key={item.id} className={`py-2.5 flex items-center gap-3 ${cancelled ? 'opacity-40' : ''}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-800">{item.quantity}x</span>
                  <span className={`text-sm ${cancelled ? 'line-through' : 'text-slate-700'}`}>{item.item_name}</span>
                  {!cancelled && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                      {item.status}
                    </span>
                  )}
                </div>
                {item.special_instructions && (
                  <p className="text-[11px] text-danger/70 italic mt-0.5">* {item.special_instructions}</p>
                )}
                <p className="text-xs tabular-nums text-slate-500">{item.quantity} × ₹{parseFloat(item.unit_price).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onEditPrice(item.id, item.unit_price)}
                  className="text-sm font-bold text-slate-700 hover:text-primary transition-colors cursor-pointer"
                  disabled={cancelled || locked}
                  title="Click to override price"
                >
                  ₹{parseFloat(item.total_price).toFixed(2)}
                </button>
                {!cancelled && !locked && (
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete item"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
