import { toast } from 'sonner';

/** "Are you sure?" toast before marking an item out of stock / restoring it. */
export function confirmStockToggle(item, onConfirm) {
  if (!item) return;
  const action = item.is_available ? 'mark as out of stock' : 'restore to stock';
  const currentStatus = item.is_available ? 'in stock' : 'out of stock';

  toast.custom(
    (t) => (
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 max-w-sm w-full">
        <p className="text-sm font-medium text-slate-800">
          Are you sure you want to <span className="font-bold">{action}</span> "{item.item_name}"?
        </p>
        <p className="text-xs text-slate-500 mt-1">Current status: {currentStatus}</p>
        <div className="flex gap-2 justify-end mt-4">
          <button
            onClick={() => {
              toast.dismiss(t);
              onConfirm(item.id);
            }}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary-hover transition-colors"
          >
            Yes, {action}
          </button>
          <button onClick={() => toast.dismiss(t)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    ),
    { duration: 10000, position: 'top-center' }
  );
}
