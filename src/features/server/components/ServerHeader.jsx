import { useNow } from '../../../shared/hooks/useNow';
import { useServerStore } from '../store';

/** Left side of the server header: just the page title (Back is in the dock). */
export function ServerNav() {
  const view = useServerStore((s) => s.view);
  const title = view === 'order' ? 'Take order' : 'Tables';
  return (
    <div className="flex min-w-0 items-center gap-3">
      <h1 className="truncate text-2xl font-extrabold text-slate-900">{title}</h1>
    </div>
  );
}

/** Date and time in one pill. Refresh, Full screen and Back live in the bottom dock. */
export function ServerHeaderTools() {
  const now = new Date(useNow(15_000));

  return (
    <>
      <span className="hidden items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 md:flex">
        {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        <span className="h-4 w-px bg-slate-200" />
        {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
      </span>
    </>
  );
}
