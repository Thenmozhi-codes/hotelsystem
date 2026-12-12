import { CheckCircle2 } from 'lucide-react';
import FullPage from '../../../shared/ui/FullPage';

/** Shown after the payment went through: how much change to hand back, then back to the tables. */
export default function PaidScreen({ total, received, title, onDone }) {
  const change = Math.max(0, received - total);
  return (
    <FullPage
      title={`Paid · ${title}`}
      icon={<CheckCircle2 size={24} />}
      size="sm"
      card={false}
      backLabel="Tables"
      onClose={onDone}
      footer={(
        <button type="button" onClick={onDone} className="flex h-[var(--tap-lg)] w-full cursor-pointer items-center justify-center rounded-2xl bg-accent text-xl font-semibold text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98]">
          Back to tables
        </button>
      )}
    >
      <div className="flex min-h-[55dvh] flex-col items-center justify-center gap-6 py-8">
        <CheckCircle2 size={72} className="animate-scale-in text-success" aria-hidden="true" />
        {change > 0 ? (
          <div className="w-full rounded-2xl bg-success/10 p-8 text-center">
            <p className="text-base font-semibold text-success">Give change</p>
            <p className="text-6xl font-semibold leading-tight tabular-nums text-slate-900">₹{change}</p>
            <p className="mt-2 text-base tabular-nums text-slate-600">Received ₹{received} for ₹{total}</p>
          </div>
        ) : (
          <div className="w-full rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <p className="text-3xl font-semibold text-slate-900">No change</p>
            <p className="mt-1 text-base tabular-nums text-slate-600">₹{total} received</p>
          </div>
        )}
      </div>
    </FullPage>
  );
}
