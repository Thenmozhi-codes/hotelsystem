import { CalendarDays } from 'lucide-react';
import { PRESETS } from '../dateRange';

const dateInput = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm tabular-nums text-slate-800 outline-none focus:border-slate-900 focus:ring-2 focus:ring-accent/30';

/** Period picker for the report pages: quick presets + From / To dates. `r` comes from useDateRange(). */
export default function RangeBar({ r }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
      <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
        {PRESETS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={r.preset === key} onClick={() => r.choose(key)}
            className={`h-11 cursor-pointer rounded-lg border px-3.5 text-sm font-semibold transition-colors ${r.preset === key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <CalendarDays size={17} className="text-slate-400" aria-hidden="true" />
        <label htmlFor="rf">From</label>
        <input id="rf" type="date" value={r.range[0]} max={r.range[1]} onChange={(e) => e.target.value && r.setFrom(e.target.value)} className={dateInput} />
        <label htmlFor="rt">To</label>
        <input id="rt" type="date" value={r.range[1]} min={r.range[0]} onChange={(e) => e.target.value && r.setTo(e.target.value)} className={dateInput} />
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
          <p className="text-[13px] text-slate-500">{s.label}</p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-900">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
