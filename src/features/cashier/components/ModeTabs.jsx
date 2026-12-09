import { motion } from 'motion/react';
import { Package, Store } from 'lucide-react';
import { useCashierStore } from '../store';

const MODES = [
  { id: 'dinein', label: 'Dine-In', icon: Store },
  { id: 'takeaway', label: 'Takeaway', icon: Package },
];

/** Dine-In / Takeaway pill; the highlight slides between the two modes. */
export default function ModeTabs() {
  const mode = useCashierStore((s) => s.mode);
  const setMode = useCashierStore((s) => s.setMode);

  return (
    <div role="tablist" aria-label="Order type" className="relative inline-flex rounded-full bg-orange-50 p-1 ring-1 ring-orange-100">
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setMode(id)}
            className={`relative z-10 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-colors sm:px-7 ${active ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {active && (
              <motion.span
                layoutId="cashier-mode-pill"
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-orange-600 to-red-600 shadow-md shadow-orange-500/30"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <Icon size={17} /> {label}
          </button>
        );
      })}
    </div>
  );
}
