import { useEffect, useState } from 'react';
import { Pencil, Minus, Plus } from 'lucide-react';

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
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <div className="rounded-xl bg-amber-100 p-2 text-amber-700"><Pencil size={20} /></div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900">Edit order item</h3>
            <p className="text-xs text-slate-500">Update item name, quantity, price and instructions</p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label htmlFor="edit-item-name" className="mb-1.5 block text-sm font-semibold text-slate-700">Item name</label>
            <input id="edit-item-name" value={name} onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-item-quantity">Quantity</label>
              <div className="flex h-11 items-center rounded-lg border border-slate-300">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, Number(q) - 1))}
                  className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-50" aria-label="Decrease quantity"><Minus size={16} /></button>
                <input id="edit-item-quantity" type="number" min="1" step="1" value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="h-10 min-w-0 flex-1 border-x border-slate-200 text-center text-sm font-semibold outline-none" required />
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, Number(q) + 1))}
                  className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-slate-50" aria-label="Increase quantity"><Plus size={16} /></button>
              </div>
            </div>
            <div>
              <label htmlFor="edit-item-price" className="mb-1.5 block text-sm font-semibold text-slate-700">Unit price (₹)</label>
              <input id="edit-item-price" type="number" min="0" step="0.01" value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" required />
            </div>
          </div>

          <div>
            <label htmlFor="edit-item-instructions" className="mb-1.5 block text-sm font-semibold text-slate-700">Special instructions</label>
            <textarea id="edit-item-instructions" rows="3" value={instructions} onChange={(e) => setInstructions(e.target.value)}
              placeholder="Example: Extra spicy, no onion"
              className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3">
            <span className="text-sm font-medium text-slate-600">Updated item total</span>
            <span className="text-lg font-bold tabular-nums text-slate-900">₹{(Math.max(0, Number(quantity) || 0) * (Number.isFinite(price) ? price : 0)).toFixed(2)}</span>
          </div>
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
            Frontend-only edit: name, quantity and instructions are temporary until the backend supports saving them. Billing is paused while these unsaved edits are active.
          </p>
        </div>

        <div className="flex gap-3 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onCancel} className="h-11 flex-1 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={!valid} className="h-11 flex-1 rounded-lg bg-amber-600 font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50">Save changes</button>
        </div>
      </form>
    </div>
  );
}
