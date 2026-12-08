import { useNow } from '../../../shared/hooks/useNow';
import { formatElapsed, timerTone } from '../tableStatus';

/** "42 min" since an order started. Colour follows the waiting time (see timerTone). */
export default function Elapsed({ since, className = '' }) {
  const now = useNow(30_000);
  const ms = now - new Date(since).getTime();
  return <span className={`tabular-nums ${timerTone(ms / 60000)} ${className}`}>{formatElapsed(ms)}</span>;
}
