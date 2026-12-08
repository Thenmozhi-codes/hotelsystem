import { ArrowLeft, Maximize, RefreshCw } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { useServerActions } from '../actions';
import { useServerStore } from '../store';

/** Left side of the server header: one nav control that is the page title on the floor and a Back button inside an order. */
export function ServerNav() {
  const view = useServerStore((s) => s.view);
  const actions = useServerActions();

  if (view === 'order') {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={actions.back}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 transition-colors hover:border-slate-300 active:scale-95"
        >
          <ArrowLeft size={18} /> Tables
        </button>
        <h1 className="truncate text-xl font-extrabold text-slate-900">Take order</h1>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <h1 className="truncate text-2xl font-extrabold text-slate-900">Tables</h1>
    </div>
  );
}

const iconButton = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:text-orange-600 active:scale-95';

/** Date and time in one pill, then Refresh and Full screen. */
export function ServerHeaderTools() {
  const actions = useServerActions();
  const now = new Date(useNow(15_000));

  return (
    <>
      <span className="hidden items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 md:flex">
        {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        <span className="h-4 w-px bg-slate-200" />
        {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
      </span>
      <button type="button" onClick={actions.refresh} title="Refresh" aria-label="Refresh" className={iconButton}><RefreshCw size={18} /></button>
      <button type="button" onClick={actions.fullscreen} title="Full screen" aria-label="Full screen" className={`${iconButton} hidden sm:flex`}><Maximize size={18} /></button>
    </>
  );
}
