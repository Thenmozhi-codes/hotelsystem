import { CalendarDays, Clock } from 'lucide-react';
import { useNow } from '../hooks/useNow';

/** Live date + clock with seconds. Ticks every second; the font is tabular so the digits do not jiggle. */
export default function KioskClock({ compact = false }) {
  const now = new Date(useNow(1000));
  const chip = 'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 sm:px-3.5 sm:text-sm';
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <div className="flex shrink-0 flex-nowrap items-center gap-1.5 sm:gap-2.5" aria-label="Current date and time">
      {!compact && (
        <span className={chip}>
          <CalendarDays size={16} className="text-slate-500" />{date}
        </span>
      )}
      <span className={`${chip} tabular-nums ${compact ? '!py-1 !text-xs' : ''}`}>
        <Clock size={16} className="text-slate-500" />{time}
      </span>
    </div>
  );
}
