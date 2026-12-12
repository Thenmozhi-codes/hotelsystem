import { useState } from 'react';
import {
  addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isAfter, isBefore, isSameDay, isSameMonth,
  parseISO, startOfDay, startOfMonth, startOfWeek, subMonths,
} from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import Sheet from './Sheet';

const KEY = 'yyyy-MM-dd';
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/**
 * Touch replacement for <input type="date">. Value and onChange use 'yyyy-MM-dd' strings, like the native input.
 * min / max are 'yyyy-MM-dd' too.
 */
export default function TouchDate({ id, title = 'Pick a date', value, onChange, min, max, className = '' }) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : null;
  const [month, setMonth] = useState(() => startOfMonth(selected ?? new Date()));
  const minD = min ? startOfDay(parseISO(min)) : null;
  const maxD = max ? startOfDay(parseISO(max)) : null;
  const blocked = (d) => (minD && isBefore(d, minD)) || (maxD && isAfter(d, maxD));

  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) });
  const today = new Date();

  const openSheet = () => { setMonth(startOfMonth(selected ?? today)); setOpen(true); };
  const pick = (d) => { onChange(format(d, KEY)); setOpen(false); };
  const nav = 'flex h-[var(--tap)] w-[var(--tap)] items-center justify-center rounded-full bg-slate-100 text-slate-800 active:bg-slate-200';

  return (
    <div className={className}>
      <button
        id={id}
        type="button"
        onClick={openSheet}
        aria-haspopup="dialog"
        className="flex min-h-[var(--tap)] w-full items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 text-left text-base tabular-nums text-slate-900 transition active:bg-slate-50"
      >
        <CalendarDays size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
        <span className="truncate">{selected ? format(selected, 'dd MMM yyyy') : 'Pick a date'}</span>
      </button>

      {open && (
        <Sheet
          title={title}
          onClose={() => setOpen(false)}
          footer={!blocked(today) && (
            <button type="button" onClick={() => pick(today)} className="flex h-[var(--tap-lg)] w-full items-center justify-center rounded-2xl border border-slate-300 bg-white text-lg font-semibold text-slate-900 active:bg-slate-100">
              Today, {format(today, 'd MMM')}
            </button>
          )}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <button type="button" aria-label="Previous month" onClick={() => setMonth((m) => subMonths(m, 1))} className={nav}><ChevronLeft size={22} /></button>
            <p className="text-lg font-semibold text-slate-900">{format(month, 'MMMM yyyy')}</p>
            <button type="button" aria-label="Next month" onClick={() => setMonth((m) => addMonths(m, 1))} className={nav}><ChevronRight size={22} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-sm font-medium text-slate-500">
            {WEEKDAYS.map((d, i) => <span key={i} className="py-1">{d}</span>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {days.map((d) => {
              const on = selected && isSameDay(d, selected);
              const out = !isSameMonth(d, month);
              const off = blocked(d);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  disabled={off}
                  onClick={() => pick(d)}
                  aria-pressed={!!on}
                  aria-label={format(d, 'EEEE d MMMM yyyy')}
                  className={`flex aspect-square min-h-11 items-center justify-center rounded-xl text-lg tabular-nums transition-colors disabled:opacity-25 ${on ? 'bg-slate-900 font-semibold text-white' : isSameDay(d, today) ? 'border-2 border-accent font-semibold text-slate-900 active:bg-slate-100' : `${out ? 'text-slate-300' : 'text-slate-800'} active:bg-slate-100`}`}
                >
                  {format(d, 'd')}
                </button>
              );
            })}
          </div>
        </Sheet>
      )}
    </div>
  );
}
