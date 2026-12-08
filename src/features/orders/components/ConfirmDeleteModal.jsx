import { AlertTriangle } from 'lucide-react';

/** Presentational "delete this order item?" dialog. */
export default function ConfirmDeleteModal({ open, onCancel, onConfirm, isPending }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
        <div className="mx-auto w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle size={28} className="text-red-600" />
        </div>
        <h3 className="font-bold text-slate-800 text-lg mb-2">Delete Item?</h3>
        <p className="text-slate-500 text-sm mb-6">Are you sure you want to remove this item from the order?</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={onConfirm} disabled={isPending} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 disabled:opacity-60">Delete</button>
        </div>
      </div>
    </div>
  );
}
