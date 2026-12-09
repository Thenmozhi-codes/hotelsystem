import { CalendarDays, Clock } from 'lucide-react';
import { useNow } from '../hooks/useNow';

/** Live date + clock with seconds. Ticks every second; the font is tabular so the digits do not jiggle. */
export default function KioskClock({ compact = false }) {
  const now = new Date(useNow(1000));
  const chip = 'flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm';
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <div className="flex items-center gap-2.5">
      {!compact && (
        <span className={`${chip} hidden lg:flex`}>
          <CalendarDays size={16} className="text-slate-500" />{date}
        </span>
      )}
      <span className={`${chip} tabular-nums`}>
        <Clock size={16} className="text-slate-500" />{time}
      </span>
    </div>
  );
}
