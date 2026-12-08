import { motion } from 'motion/react';
import { Package, Store } from 'lucide-react';
import { useCashierStore } from '../store';

const MODES = [
  { id: 'dinein', label: 'Dine-In', icon: Store },
  { id: 'takeaway', label: 'Takeaway', icon: Package },
];

/** Segmented control with a highlight that slides between the two modes. */
export default function ModeTabs() {
  const mode = useCashierStore((s) => s.mode);
  const setMode = useCashierStore((s) => s.setMode);

  return (
    <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="relative inline-flex w-full rounded-2xl bg-slate-100 p-1 sm:w-auto">
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-8 py-3 text-sm font-semibold transition-colors sm:flex-none ${
                active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="cashier-mode-pill"
                  className="absolute inset-0 -z-10 rounded-xl bg-primary shadow-md shadow-primary/30"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <Icon size={18} /> {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
