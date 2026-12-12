import { DollarSign } from 'lucide-react';
import FullPage from '../../../shared/ui/FullPage';
import { useUpdateItemPrice } from '../../orders/hooks';
import { useServerStore } from '../store';

const BTN = 'flex h-[var(--tap-lg)] w-full cursor-pointer items-center justify-center rounded-2xl text-lg font-semibold transition-[filter,transform] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60';

export default function PriceEditModal({ orderId }) {
  const editingPrice = useServerStore((s) => s.editingPrice);
  const priceInput = useServerStore((s) => s.priceInput);
  const setPriceInput = useServerStore((s) => s.setPriceInput);
  const cancel = useServerStore((s) => s.cancelPriceEdit);
  const update = useUpdateItemPrice(orderId);

  if (!editingPrice) return null;

  const confirm = (e) => {
    e?.preventDefault();
    if (!priceInput || !orderId) return;
    update.mutate({ itemId: editingPrice.itemId, newPrice: parseFloat(priceInput) }, { onSuccess: cancel });
  };

  return (
    <FullPage
      title="Override price"
      description={`Current: ₹${editingPrice.currentPrice.toFixed(2)}`}
      icon={<DollarSign size={24} />}
      size="sm"
      onClose={cancel}
      autoFocus
      footer={(
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={cancel} className={`${BTN} border border-slate-300 bg-white text-slate-800 active:bg-slate-100`}>Cancel</button>
          <button type="submit" form="price-edit-form" disabled={update.isPending || !priceInput} className={`${BTN} bg-accent text-slate-900`}>
            {update.isPending ? 'Saving…' : 'Confirm'}
          </button>
        </div>
      )}
    >
      <form id="price-edit-form" onSubmit={confirm} className="p-5">
        <label htmlFor="price-edit-input" className="mb-2 block text-base font-medium text-slate-700">New price (₹)</label>
        <input
          id="price-edit-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={priceInput}
          onChange={(e) => setPriceInput(e.target.value)}
          className="h-16 w-full rounded-2xl border-2 border-slate-300 px-4 text-3xl font-bold tabular-nums outline-none focus:border-primary"
        />
      </form>
    </FullPage>
  );
}
