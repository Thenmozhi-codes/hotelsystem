import { motion } from 'motion/react';
import { LayoutGrid, List, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useServerStore } from '../store';

const MODES = [
  { id: 'dinein', label: 'Dine-In', Icon: UtensilsCrossed },
  { id: 'takeaway', label: 'Takeaway', Icon: ShoppingBag },
];

/** Centered Dine-In / Takeaway pill, with the grid / list switch on the right (dine-in only). */
export default function ModeToggle() {
  const mode = useServerStore((s) => s.mode);
  const setMode = useServerStore((s) => s.setMode);
  const tableView = useServerStore((s) => s.tableView);
  const setTableView = useServerStore((s) => s.setTableView);

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center">
      <span />
      <div className="relative inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
        {MODES.map(({ id, label, Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`relative z-10 flex w-36 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition-colors sm:w-44 ${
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

      <div className="flex justify-end">
        {mode === 'dinein' && (
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {[['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']].map(([id, Icon, title]) => (
              <button
                key={id}
                type="button"
                title={title}
                onClick={() => setTableView(id)}
                className={`cursor-pointer rounded-lg p-2 transition-colors ${
                  tableView === id ? 'bg-orange-500 text-white shadow' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
