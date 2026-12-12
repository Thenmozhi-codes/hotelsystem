import { useEffect, useState } from 'react';
import { Pencil, Minus, Plus } from 'lucide-react';
import FullPage from '../../../shared/ui/FullPage';

const FIELD = 'h-[var(--tap)] w-full rounded-xl border border-slate-300 px-4 text-base outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';
const BTN = 'flex h-[var(--tap-lg)] w-full cursor-pointer items-center justify-center rounded-2xl text-lg font-semibold transition-[filter,transform] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Frontend-only item editor. Changes are kept in the current billing screen state;
 * the backend currently exposes price-only updates, not a full item update endpoint.
 */
export default function EditOrderItemModal({ item, onCancel, onSave }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState('');
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (!item) return;
    setName(item.item_name ?? '');
    setQuantity(Math.max(1, Number(item.quantity) || 1));
    setUnitPrice(String(item.unit_price ?? '0'));
    setInstructions(item.special_instructions ?? '');
  }, [item]);

  if (!item) return null;

  const price = Number(unitPrice);
  const valid = name.trim().length > 0 && Number.isInteger(Number(quantity)) &&
    Number(quantity) >= 1 && Number.isFinite(price) && price >= 0;

  const submit = (event) => {
    event.preventDefault();
    if (!valid) return;
    onSave({
      ...item,
      item_name: name.trim(),
      quantity: Number(quantity),
      unit_price: price,
      total_price: Number((Number(quantity) * price).toFixed(2)),
      special_instructions: instructions.trim(),
    });
  };

  return (
    <FullPage
      title="Edit order item"
      description="Update item name, quantity, price and instructions"
      icon={<Pencil size={22} />}
      size="sm"
      onClose={onCancel}
      autoFocus
      footer={(
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onCancel} className={`${BTN} border border-slate-300 bg-white text-slate-800 active:bg-slate-100`}>Cancel</button>
          <button type="submit" form="edit-item-form" disabled={!valid} className={`${BTN} bg-accent text-slate-900`}>Save changes</button>
        </div>
      )}
    >
      <form id="edit-item-form" onSubmit={submit} className="space-y-5 p-5">
        <div>
          <label htmlFor="edit-item-name" className="mb-1.5 block text-base font-semibold text-slate-700">Item name</label>
          <input id="edit-item-name" value={name} onChange={(e) => setName(e.target.value)} className={FIELD} required />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-base font-semibold text-slate-700" htmlFor="edit-item-quantity">Quantity</label>
            <div className="flex h-[var(--tap-lg)] items-center overflow-hidden rounded-xl border border-slate-300">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, Number(q) - 1))}
                className="flex h-full w-16 cursor-pointer items-center justify-center bg-slate-50 text-slate-700 active:bg-slate-200" aria-label="Decrease quantity"><Minus size={22} /></button>
              <input id="edit-item-quantity" type="number" inputMode="numeric" min="1" step="1" value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-full min-w-0 flex-1 border-x border-slate-200 text-center text-xl font-semibold tabular-nums outline-none" required />
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, Number(q) + 1))}
                className="flex h-full w-16 cursor-pointer items-center justify-center bg-slate-50 text-slate-700 active:bg-slate-200" aria-label="Increase quantity"><Plus size={22} /></button>
            </div>
          </div>
          <div>
            <label htmlFor="edit-item-price" className="mb-1.5 block text-base font-semibold text-slate-700">Unit price (₹)</label>
            <input id="edit-item-price" type="number" inputMode="decimal" min="0" step="0.01" value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className={`${FIELD} !h-[var(--tap-lg)] text-xl font-semibold tabular-nums`} required />
          </div>
        </div>

        <div>
          <label htmlFor="edit-item-instructions" className="mb-1.5 block text-base font-semibold text-slate-700">Special instructions</label>
          <textarea id="edit-item-instructions" rows="3" value={instructions} onChange={(e) => setInstructions(e.target.value)}
            placeholder="Example: Extra spicy, no onion"
            className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-4">
          <span className="text-base font-medium text-slate-600">Updated item total</span>
          <span className="text-2xl font-bold tabular-nums text-slate-900">₹{(Math.max(0, Number(quantity) || 0) * (Number.isFinite(price) ? price : 0)).toFixed(2)}</span>
        </div>
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
          Frontend-only edit: name, quantity and instructions are temporary until the backend supports saving them. Billing is paused while these unsaved edits are active.
        </p>
      </form>
    </FullPage>
  );
}
