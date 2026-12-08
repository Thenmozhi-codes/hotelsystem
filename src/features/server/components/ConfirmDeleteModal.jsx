import { AlertTriangle } from 'lucide-react';
import { useDeleteOrderItem } from '../../orders/hooks';
import { useServerStore } from '../store';

export default function ConfirmDeleteModal({ orderId }) {
  const itemId = useServerStore((s) => s.confirmDeleteId);
  const cancel = useServerStore((s) => s.cancelDelete);
  const remove = useDeleteOrderItem(orderId);

  if (!itemId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
        <div className="mx-auto w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle size={28} className="text-red-600" />
        </div>
        <h3 className="font-bold text-slate-800 text-lg mb-2">Remove Item?</h3>
        <p className="text-slate-500 text-sm mb-6">This will remove the item from the active order. This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={cancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => remove.mutate(itemId, { onSuccess: cancel })}
            disabled={remove.isPending}
            className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 disabled:opacity-60 transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
