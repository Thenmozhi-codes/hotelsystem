import { CheckCircle2 } from 'lucide-react';

/** Shown after the payment went through: how much change to hand back, then back to the tables. */
export default function PaidScreen({ total, received, title, onDone }) {
  const change = Math.max(0, received - total);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-label="Paid">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <p className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <CheckCircle2 className="animate-scale-in text-success" /> Paid · {title}
        </p>
        {change > 0 ? (
          <div className="rounded-xl bg-success/10 p-5 text-center">
            <p className="text-sm font-semibold text-success">Give change</p>
            <p className="text-[40px] font-semibold leading-tight tabular-nums text-slate-900">₹{change}</p>
            <p className="mt-1 text-sm tabular-nums text-slate-600">Received ₹{received} for ₹{total}</p>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-5 text-center">
            <p className="text-2xl font-semibold text-slate-900">No change</p>
            <p className="text-sm tabular-nums text-slate-600">₹{total} received</p>
          </div>
        )}
        <button type="button" onClick={onDone} className="mt-4 h-14 w-full cursor-pointer rounded-lg bg-accent text-lg font-semibold text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98]">Back to tables</button>
      </div>
    </div>
  );
}
