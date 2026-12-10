import { Pencil, Trash2 } from 'lucide-react';

/** Order lines with full item editing + delete. Both are disabled while the table is locked by someone else. */
export default function BillingItems({ items, locked, onEditItem, onDelete }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-2">
        <h3 className="font-semibold text-slate-900">Order items</h3>
        <span className="text-sm tabular-nums text-slate-500">{items.length} items</span>
      </div>
      <div className="divide-y divide-dashed divide-slate-200">
        {items.map((item) => {
          const cancelled = item.status === 'cancelled';
          return (
            <div key={item.id} className={`flex items-center gap-3 py-2.5 ${cancelled ? 'opacity-40' : ''}`}>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2">
                  <span className="text-[15px] font-semibold tabular-nums text-slate-900">{item.quantity}x</span>
                  <span className={`text-[15px] ${cancelled ? 'line-through' : 'text-slate-800'}`}>{item.item_name}</span>
                  {!cancelled && <span className="text-xs font-medium capitalize text-slate-500">· {item.status}</span>}
                </div>
                {item.special_instructions && (
                  <p className="mt-0.5 text-xs text-danger/80">* {item.special_instructions}</p>
                )}
                <p className="text-[13px] tabular-nums text-slate-500">{item.quantity} × ₹{parseFloat(item.unit_price).toFixed(2)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-sm font-semibold tabular-nums text-slate-900">
                  ₹{parseFloat(item.total_price).toFixed(2)}
                </span>
                {!cancelled && !locked && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label={`Edit ${item.item_name}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      title="Edit item details"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.item_name}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-danger transition-colors hover:bg-danger/10"
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
