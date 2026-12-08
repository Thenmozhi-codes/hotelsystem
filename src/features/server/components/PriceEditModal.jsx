import { DollarSign } from 'lucide-react';
import { useUpdateItemPrice } from '../../orders/hooks';
import { useServerStore } from '../store';

export default function PriceEditModal({ orderId }) {
  const editingPrice = useServerStore((s) => s.editingPrice);
  const priceInput = useServerStore((s) => s.priceInput);
  const setPriceInput = useServerStore((s) => s.setPriceInput);
  const cancel = useServerStore((s) => s.cancelPriceEdit);
  const update = useUpdateItemPrice(orderId);

  if (!editingPrice) return null;

  const confirm = () => {
    if (!priceInput || !orderId) return;
    update.mutate({ itemId: editingPrice.itemId, newPrice: parseFloat(priceInput) }, { onSuccess: cancel });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-amber-100 rounded-xl">
            <DollarSign size={24} className="text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Override Price</h3>
            <p className="text-xs text-slate-500">Current: ₹{editingPrice.currentPrice.toFixed(2)}</p>
          </div>
        </div>
        <input
          type="number"
          min="0"
          step="0.01"
          value={priceInput}
          onChange={(e) => setPriceInput(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-xl font-bold mb-4 focus:outline-none focus:border-primary"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={cancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={update.isPending}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover disabled:opacity-60 transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
