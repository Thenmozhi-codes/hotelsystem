import { motion } from 'motion/react';
import { Package, Store } from 'lucide-react';
import { useCashierStore } from '../store';

const MODES = [
  { id: 'dinein', label: 'Dine-in', icon: Store },
  { id: 'takeaway', label: 'Takeaway', icon: Package },
];

/** Dine-in / Takeaway switch; the navy highlight slides between the two modes. */
export default function ModeTabs() {
  const mode = useCashierStore((s) => s.mode);
  const setMode = useCashierStore((s) => s.setMode);

  return (
    <div role="tablist" aria-label="Order type" className="relative inline-flex rounded-xl bg-slate-100 p-1">
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setMode(id)}
            className={`relative z-10 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors sm:px-7 ${active ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {active && (
              <motion.span
                layoutId="cashier-mode-pill"
                className="absolute inset-0 -z-10 rounded-lg bg-slate-900"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <Icon size={17} className={active ? 'text-accent' : ''} /> {label}
          </button>
        );
      })}
    </div>
  );
}
