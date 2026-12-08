import { Package, Store } from 'lucide-react';
import { useServerStore } from '../store';

export default function ModeToggle() {
  const mode = useServerStore((s) => s.mode);
  const setMode = useServerStore((s) => s.setMode);

  return (
    <div className="bg-white border-b border-slate-200 p-2 shrink-0">
      <div className="flex items-center gap-2 max-w-md mx-auto">
        <button
          onClick={() => setMode('dinein')}
          className={`flex-1 h-11 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border
            ${mode === 'dinein'
              ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
              : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50 hover:text-primary'}`}
        >
          <Store size={16} />
          <span>DINE-IN</span>
        </button>
        <button
          onClick={() => setMode('takeaway')}
          className={`flex-1 h-11 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border
            ${mode === 'takeaway'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
              : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-600'}`}
        >
          <Package size={16} />
          <span>TAKEAWAY</span>
        </button>
      </div>
    </div>
  );
}
