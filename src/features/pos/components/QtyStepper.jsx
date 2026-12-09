import { Minus, Plus } from 'lucide-react';

const SIZES = {
  sm: { box: 'h-11', btn: 'w-10', icon: 18, text: 'w-9 text-base' },
  md: { box: 'h-12', btn: 'w-12', icon: 20, text: 'w-11 text-lg' },
};

/** − qty + control with touch-sized buttons. */
export default function QtyStepper({ value, onChange, size = 'sm' }) {
  const s = SIZES[size];
  return (
    <div className={`inline-flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs ${s.box}`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(-1)}
        className={`flex h-full ${s.btn} cursor-pointer items-center justify-center text-slate-500 transition-colors hover:bg-danger/10 hover:text-danger active:bg-danger/20`}
      >
        <Minus size={s.icon} />
      </button>
      <span className={`${s.text} text-center font-bold text-slate-900 tabular-nums`}>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(1)}
        className={`flex h-full ${s.btn} cursor-pointer items-center justify-center text-slate-500 transition-colors hover:bg-success/10 hover:text-success active:bg-success/20`}
      >
        <Plus size={s.icon} />
      </button>
    </div>
  );
}
