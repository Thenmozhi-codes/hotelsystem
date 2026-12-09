import { useState } from 'react';
import { Check, Split } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { useSplitOrder } from '../../orders/hooks';

/**
 * Split one bill in two: tick the items that should be paid separately, they move to a new bill
 * for the same table. The rest stay on this bill. At least one item must stay and one must move.
 */
export default function SplitBillModal({ order, onClose, onSplit }) {
  const split = useSplitOrder(order.id);
  const [picked, setPicked] = useState(() => new Set());
  const lines = (order.items ?? []).filter((i) => i.status !== 'cancelled');

  const toggle = (id) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const movedTotal = lines.filter((i) => picked.has(i.id)).reduce((sum, i) => sum + parseFloat(i.total_price), 0);
  const keptCount = lines.length - picked.size;
  const valid = picked.size > 0 && keptCount > 0;

  const submit = () => {
    if (!valid || split.isPending) return;
    split.mutate([...picked], { onSuccess: (created) => onSplit?.(created) });
  };

  return (
    <Modal title={`Split bill · ${order.table_no ?? order.order_number}`} description="Tick the items to pay on a separate bill." icon={<Split size={20} />} size="md" onClose={onClose}>
      <div className="p-5">
        <ul className="max-h-[50vh] space-y-1.5 overflow-y-auto">
          {lines.map((i) => {
            const on = picked.has(i.id);
            return (
              <li key={i.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(i.id)}
                  className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${on ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`}
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${on ? 'border-slate-900 bg-slate-900 text-accent' : 'border-slate-300 bg-white text-transparent'}`}>
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] text-slate-800"><span className="font-semibold tabular-nums">{i.quantity}x</span> {i.item_name}</span>
                  <span className="text-[15px] font-semibold tabular-nums text-slate-900">₹{parseFloat(i.total_price).toFixed(2)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm">
          <span className="text-slate-600">{picked.size} to the new bill · {keptCount} stay here</span>
          <span className="text-base font-semibold tabular-nums text-slate-900">₹{movedTotal.toFixed(2)}</span>
        </div>
        {picked.size > 0 && keptCount === 0 && <p className="mt-2 text-sm font-medium text-danger">Leave at least one item on this bill.</p>}

        <div className="mt-4 flex gap-3">
          <button type="button" onClick={onClose} className="h-12 flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white text-[15px] font-semibold text-slate-700 transition-colors hover:bg-slate-50">Cancel</button>
          <button
            type="button"
            disabled={!valid || split.isPending}
            onClick={submit}
            className="h-12 flex-1 cursor-pointer rounded-lg bg-accent text-[15px] font-semibold text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:active:scale-100"
          >
            {split.isPending ? 'Splitting…' : 'Split to new bill'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
