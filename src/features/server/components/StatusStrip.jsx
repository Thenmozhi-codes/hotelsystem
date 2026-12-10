import { STATUS, STATUS_ORDER } from '../tableStatus';

/**
 * One row that replaces the stat cards, the status legend and the status filters.
 * Each chip shows a live count and filters the floor when tapped; tap it again to clear.
 */
export default function StatusStrip({ rows, value, onChange }) {
  const count = (k) => rows.filter((r) => r.key === k).length;
  const chip = 'flex h-12 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border px-4 text-base font-semibold transition-colors active:scale-[0.97]';
  const on = 'border-slate-900 bg-slate-900 text-white';
  const off = 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';

  return (
    <div role="group" aria-label="Filter tables by status" className="flex min-w-0 items-center gap-2 overflow-x-auto py-0.5">
      <button type="button" aria-pressed={value === 'all'} onClick={() => onChange('all')} className={`${chip} ${value === 'all' ? on : off}`}>
        All <span className="tabular-nums opacity-60">{rows.length}</span>
      </button>
      {STATUS_ORDER.map((k) => {
        const s = STATUS[k];
        const n = count(k);
        const active = value === k;
        return (
          <button
            key={k}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? 'all' : k)}
            disabled={n === 0 && !active}
            className={`${chip} ${active ? on : off} ${n === 0 && !active ? 'cursor-default opacity-40 active:scale-100' : ''}`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${s.dot} ${k === 'ready' && n > 0 ? 'animate-pulse' : ''}`} />
            {s.label}
            <span className="tabular-nums opacity-60">{n}</span>
          </button>
        );
      })}
    </div>
  );
}