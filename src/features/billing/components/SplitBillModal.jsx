import { tokenOf } from '../../../shared/lib/takeawayToken';
import { useState } from 'react';
import { Minus, Plus, Split } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { useSplitOrder } from '../../orders/hooks';

const money = (n) => `₹${Number(n).toFixed(2)}`;
const step = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30';

/**
 * Split one bill in two, unit by unit: "2x Biryani" can become 1 on this bill and 1 on the friend's bill.
 * `onSplit(orderId)` is called with whichever of the two bills the cashier wants to pay first.
 */
export default function SplitBillModal({ order, onClose, onSplit }) {
  const split = useSplitOrder(order.id);
  const [move, setMove] = useState({}); // itemId -> units going to bill 2
  const [done, setDone] = useState(null); // the two bills, after the split
  const lines = (order.items ?? []).filter((i) => i.status !== 'cancelled');

  const unit = (i) => parseFloat(i.total_price) / i.quantity;
  const sum = (count) => lines.reduce((s, i) => s + unit(i) * count(i), 0);
  const moved = lines.reduce((s, i) => s + (move[i.id] || 0), 0);
  const units = lines.reduce((s, i) => s + Number(i.quantity), 0);
  const first = sum((i) => i.quantity - (move[i.id] || 0));
  const second = sum((i) => move[i.id] || 0);
  const valid = moved > 0 && moved < units;

  const change = (i, by) => setMove((m) => ({ ...m, [i.id]: Math.min(Number(i.quantity), Math.max(0, (m[i.id] || 0) + by)) }));

  const submit = () => {
    if (!valid || split.isPending) return;
    const items = lines.filter((i) => move[i.id]).map((i) => ({ order_item_id: i.id, quantity: move[i.id] }));
    const amounts = [first, second];
    split.mutate(items, {
      onSuccess: (created) => setDone([{ id: order.id, amount: amounts[0] }, { id: created.id, amount: amounts[1] }]),
    });
  };

  return (
    <Modal title={`Split bill · ${order.table_no ?? tokenOf(order) ?? order.order_number}`} description={done ? 'Two separate bills are ready.' : 'Press + to move items to Bill 2.'} icon={<Split size={20} />} size="md" onClose={onClose}>
      <div className="p-5">
        {done ? (
          <div className="space-y-3">
            {done.map((bill, n) => (
              <button key={bill.id} type="button" onClick={() => onSplit?.(bill.id)} className="flex h-16 w-full cursor-pointer items-center justify-between rounded-xl border-2 border-slate-900 px-4 text-lg font-semibold text-slate-900 active:scale-[0.98]">
                <span>Pay Bill {n + 1}</span>
                <span className="tabular-nums">{money(bill.amount)}</span>
              </button>
            ))}
            <p className="text-sm text-slate-500">Amounts are before tax and discount. The other bill stays in Open Orders.</p>
          </div>
        ) : (
          <>
            <ul className="max-h-[45vh] divide-y divide-slate-100 overflow-y-auto">
              {lines.map((i) => {
                const n = move[i.id] || 0;
                return (
                  <li key={i.id} className="flex items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-slate-900">{i.item_name}</span>
                      <span className="text-sm tabular-nums text-slate-500">{money(unit(i))} each</span>
                    </span>
                    <span className="text-sm tabular-nums text-slate-600">Bill 1: <b>{i.quantity - n}</b></span>
                    <button type="button" className={step} disabled={n === 0} onClick={() => change(i, -1)} aria-label={`Move one ${i.item_name} back to Bill 1`}><Minus size={18} /></button>
                    <button type="button" className={step} disabled={n >= i.quantity} onClick={() => change(i, 1)} aria-label={`Move one ${i.item_name} to Bill 2`}><Plus size={18} /></button>
                    <span className="text-sm tabular-nums text-slate-600">Bill 2: <b>{n}</b></span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              {[first, second].map((amount, n) => (
                <div key={n} className="rounded-lg bg-slate-50 py-2">
                  <p className="text-sm text-slate-500">Bill {n + 1}</p>
                  <p className="text-xl font-semibold tabular-nums text-slate-900">{money(amount)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={onClose} className="h-12 flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white font-semibold text-slate-700">Cancel</button>
              <button type="button" disabled={!valid || split.isPending} onClick={submit} className="h-12 flex-1 cursor-pointer rounded-lg bg-accent font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                {split.isPending ? 'Splitting…' : 'Split into 2 bills'}
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
