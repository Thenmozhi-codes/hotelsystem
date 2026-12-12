import TouchDate from '../../../shared/ui/touch/TouchDate';
import { PRESETS } from '../dateRange';

/** Period picker for the report pages: quick presets + From / To dates. `r` comes from useDateRange(). */
export default function RangeBar({ r }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 xl:flex-row xl:items-center xl:justify-between">
      <div role="group" aria-label="Period" className="flex gap-2 overflow-x-auto overscroll-x-contain pb-0.5 xl:flex-wrap xl:overflow-visible">
        {PRESETS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={r.preset === key} onClick={() => r.choose(key)}
            className={`h-[var(--tap)] shrink-0 cursor-pointer whitespace-nowrap rounded-xl border px-4 text-base font-semibold transition-colors ${r.preset === key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 items-center gap-3 sm:flex">
        <TouchDate title="From date" value={r.range[0]} max={r.range[1]} onChange={(v) => v && r.setFrom(v)} className="min-w-0 sm:w-48" />
        <TouchDate title="To date" value={r.range[1]} min={r.range[0]} onChange={(v) => v && r.setTo(v)} className="min-w-0 sm:w-48" />
      </div>
    </div>
  );
}

/** Row of headline numbers above a report table. items: [{ label, value }] */
export function StatCards({ items }) {
  return (
    <div className={`grid grid-cols-2 gap-3 ${items.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((s) => (
        <div key={s.label} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-sm text-slate-500">{s.label}</p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-900">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
