import { motion } from 'motion/react';
import { ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useServerStore } from '../store';

const MODES = [
  { id: 'dinein', label: 'Dine-In', Icon: UtensilsCrossed },
  { id: 'takeaway', label: 'Takeaway', Icon: ShoppingBag },
];

/** Dine-In / Takeaway pill with the grid / list switch beside it (dine-in only). */
export default function ModeToggle() {
  const mode = useServerStore((s) => s.mode);
  const setMode = useServerStore((s) => s.setMode);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
        {MODES.map(({ id, label, Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`relative z-10 flex w-32 cursor-pointer items-center justify-center gap-2 rounded-full h-12 text-base font-bold transition-colors ${
                active ? 'text-white' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="server-mode-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 shadow-md shadow-orange-500/30"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <Icon size={17} /> {label}
            </button>
          );
        })}
      </div>

    </div>
  );
}
