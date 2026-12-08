import { DollarSign } from 'lucide-react';

/** Presentational price-override dialog. State and mutation are owned by the caller. */
export default function PriceEditModal({ editing, value, onChange, onCancel, onConfirm, isPending }) {
  if (!editing) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-amber-100 rounded-xl"><DollarSign size={24} className="text-amber-600" /></div>
          <div>
            <h3 className="font-bold text-slate-800">Override Price</h3>
            <p className="text-xs text-slate-500">Current: ₹{editing.currentPrice.toFixed(2)}</p>
          </div>
        </div>
        <input
          type="number" min="0" step="0.01" value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 text-lg font-bold mb-4" autoFocus
        />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={onConfirm} disabled={isPending} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover disabled:opacity-60">Confirm</button>
        </div>
      </div>
    </div>
  );
}
