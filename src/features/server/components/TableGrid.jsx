import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Clock, Fan, LayoutGrid, Leaf, Lock, Search, Snowflake, UtensilsCrossed } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { formatClock, STATUS } from '../tableStatus';
import StatusStrip from './StatusStrip';

const ZONE_ICONS = {
  'AC Hall': Snowflake,
  Garden: Leaf,
  'Non-AC Hall': Fan,
};

// Tile size limits (px) used when fitting a zone to the screen.
const GAP = 12;
const MIN_W = 96;
const MIN_H = 96;
const MAX_W = 220;
const MAX_H = 150;
const COMPACT_BELOW = 112; // tiles shorter than this use a smaller icon

/**
 * Pick the column count that makes the tiles as big as possible while the whole zone still fits
 * on screen with no scrolling. If even the smallest tile size cannot fit, use the smallest size
 * with as many columns as fit, and the area scrolls.
 */
function fitGrid(width, height, count) {
  if (!width || !height || !count) return null;
  let best = null;
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const w = (width - GAP * (cols - 1)) / cols;
    const h = (height - GAP * (rows - 1)) / rows;
    if (w < MIN_W) break;
    if (h < MIN_H) continue;
    const score = Math.min(w, MAX_W) * Math.min(h, MAX_H);
    if (!best || score >= best.score) best = { cols, tileW: Math.min(w, MAX_W), tileH: Math.min(h, MAX_H), score };
  }
  if (best) return best;
  const cols = Math.max(1, Math.min(count, Math.floor((width + GAP) / (MIN_W + GAP))));
  return { cols, tileW: Math.min(MAX_W, (width - GAP * (cols - 1)) / cols), tileH: MIN_H };
}

/** Watches an element's size so the grid can re-fit when the window or the filters change. */
function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setSize((prev) => (prev.w === el.clientWidth && prev.h === el.clientHeight ? prev : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const WARN_MIN = 30;
const LATE_MIN = 45;

/** Time since the order was placed. Turns amber after 30 min and red after 45, so slow tables stand out. */
function Elapsed({ since }) {
  const now = useNow(1000);
  const ms = now - new Date(since).getTime();
  const mins = ms / 60000;
  const tone = mins >= LATE_MIN ? 'text-danger' : mins >= WARN_MIN ? 'text-st-occupied' : 'text-slate-500';
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${tone}`}>
      <Clock size={12} />{formatClock(ms)}
    </span>
  );
}

/**
 * One table, same size every time so the zone reads as a tidy grid.
 * Every tile: icon, table number, then one info line.
 * Free = dashed outline on white, info line is the seat count ("4 Pax").
 * Busy = soft tint + status colour on the bottom edge, info lines are the amount and the timer.
 */
const TableCard = memo(function TableCard({ row, userId, onSelect, compact }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const busy = key !== 'free';
  const showTimer = order?.created_at && busy;
  const amount = Number(order?.grand_total || order?.total_amount || order?.subtotal || 0);

  return (
    <button
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      title={`${table.table_no} · ${s.label}`}
      className={`relative flex min-h-[6rem] cursor-pointer flex-col items-center justify-center ${compact ? 'gap-0.5' : 'gap-1'} overflow-hidden rounded-xl border px-2 text-center transition-colors active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${
        busy ? `${s.card} hover:brightness-[0.98]` : 'border-dashed border-slate-300 bg-white hover:border-slate-500 hover:bg-slate-50'
      }`}
    >
      {busy && <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1 ${s.bar}`} />}
      {key === 'ready' && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-pulse rounded-xl ring-2 ring-st-ready/60" style={{ animationDuration: '1.8s' }} />}

      <span className={`flex ${compact ? 'h-7 w-7' : 'h-9 w-9'} shrink-0 items-center justify-center rounded-full ${busy ? s.wrap : 'bg-slate-100 text-slate-400'}`}>
        <UtensilsCrossed size={compact ? 15 : 18} strokeWidth={1.75} aria-hidden="true" />
      </span>

      <span className={`text-lg font-semibold leading-none ${busy ? 'text-slate-900' : 'text-slate-700'}`}>{table.table_no}</span>

      {locked ? (
        <span className="flex items-center gap-1 text-xs font-medium text-slate-500"><Lock size={12} />{table.locked_by_name?.split(' ')[0]}</span>
      ) : showTimer ? (
        <span className="flex flex-col items-center gap-0.5">
          {amount > 0 && <span className="text-sm font-semibold leading-tight tabular-nums text-slate-900">₹{amount.toLocaleString('en-IN')}</span>}
          <Elapsed since={order.created_at} />
        </span>
      ) : (
        table.capacity != null && <span className="text-xs font-medium text-slate-500">{table.capacity} Pax</span>
      )}
    </button>
  );
});

/** One zone in the left rail: name, free/busy counts and a small busy-share bar. */
function ZoneButton({ floor, all, matches, filtering, active, onClick }) {
  const Icon = ZONE_ICONS[floor] || LayoutGrid;
  const busyCount = all.filter((r) => r.key !== 'free').length;
  const freeCount = all.length - busyCount;
  const share = all.length ? (busyCount / all.length) * 100 : 0;
  const dim = filtering && matches === 0 && !active;

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`relative flex min-w-[9.5rem] shrink-0 cursor-pointer flex-col gap-1.5 rounded-xl border px-3 py-2.5 text-left transition-colors active:scale-[0.98] md:min-w-0 ${
        active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
      } ${dim ? 'opacity-45' : ''}`}
    >
      <span className="flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} className={active ? 'text-accent' : 'text-slate-400'} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{floor}</span>
        {filtering && (
          <span className={`rounded-full px-1.5 text-xs font-semibold tabular-nums ${active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'}`}>{matches}</span>
        )}
      </span>
      <span className={`text-xs font-medium tabular-nums ${active ? 'text-white/70' : 'text-slate-500'}`}>{freeCount} free · {busyCount} busy</span>
      <span aria-hidden="true" className={`h-1 overflow-hidden rounded-full ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
        <span className="block h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </span>
    </button>
  );
}

export default function TableGrid({ rows, userId, onSelect }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(null);

  const floors = useMemo(() => [...new Set(rows.map((r) => r.table.floor || 'Other'))], [rows]);
  const floorOf = (r) => r.table.floor || 'Other';

  // Falls back to the first zone until one is tapped (or if the tapped zone disappears).
  const activeFloor = floors.includes(selected) ? selected : floors[0];

  // Search and the status chips narrow the tables; the zone rail then shows how many match in each zone.
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byStatus = status === 'all' ? rows : rows.filter((r) => r.key === status);
    return q ? byStatus.filter((r) => r.table.table_no.toLowerCase().includes(q)) : byStatus;
  }, [rows, query, status]);

  const filtering = query.trim() !== '' || status !== 'all';
  const shown = matching.filter((r) => floorOf(r) === activeFloor);

  // Size the tiles so the whole zone fills the free space without scrolling.
  const areaRef = useRef(null);
  const { w: areaW, h: areaH } = useSize(areaRef);
  const fit = useMemo(() => fitGrid(areaW, areaH, shown.length), [areaW, areaH, shown.length]);

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pt-3 sm:px-6">
        <div className="min-w-0 flex-1"><StatusStrip rows={rows} value={status} onChange={setStatus} /></div>
        <label className="flex h-11 w-full min-w-0 items-center rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-52">
          <Search size={17} className="mr-2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search table" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400" />
        </label>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4 pt-3 sm:px-6 md:flex-row">
        <nav aria-label="Zones" className="flex shrink-0 gap-2 overflow-x-auto md:w-48 md:flex-col md:overflow-y-auto md:overflow-x-hidden">
          {floors.map((z) => (
            <ZoneButton
              key={z}
              floor={z}
              all={rows.filter((r) => floorOf(r) === z)}
              matches={matching.filter((r) => floorOf(r) === z).length}
              filtering={filtering}
              active={z === activeFloor}
              onClick={() => setSelected(z)}
            />
          ))}
        </nav>

        <section ref={areaRef} aria-label={activeFloor} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {shown.length > 0 ? (
            <div
              className="grid gap-3"
              style={fit
                ? { gridTemplateColumns: `repeat(${fit.cols}, minmax(0, ${MAX_W}px))`, gridAutoRows: `${fit.tileH}px` }
                : { gridTemplateColumns: 'repeat(auto-fill, minmax(7.5rem, 1fr))' }}
            >
              {shown.map((row) => <TableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} compact={!!fit && fit.tileH < COMPACT_BELOW} />)}
            </div>
          ) : (
            <p className="py-16 text-center text-slate-400">
              {filtering ? `No tables match in ${activeFloor}. Try another zone, or clear the search or status filter.` : `No tables in ${activeFloor}.`}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
