import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Clock, Fan, LayoutGrid, Leaf, Lock, Search, Snowflake, Users, UtensilsCrossed } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { useIsMobile } from '../../../shared/hooks/useMedia';
import { formatClock, STATUS, STATUS_ORDER } from '../tableStatus';
import StatusStrip from './StatusStrip';
import { useServerStore } from '../store';

const ZONE_ICONS = {
  'AC Hall': Snowflake,
  Garden: Leaf,
  'Non-AC Hall': Fan,
};

// Tile size limits (px) used when fitting a zone to the screen.
// The caps are generous on purpose: on a big kiosk screen the tiles should grow to fill the area,
// and everything inside a tile scales with the tile (see TableCard), so a big tile never looks empty.
const GAP = 12;
const MIN_W = 96;
const MIN_H = 96;
const MAX_W = 180;
const MAX_H = 125;
const ASPECT_TALL = 1.15; // a tile is never taller than 1.15 x its width
const ASPECT_WIDE = 1.8;  // ... and never wider than 1.8 x its height

/**
 * Pick the column count that makes the tiles as big as possible while the whole zone still fits
 * on screen with no scrolling, keeping every tile a pleasant shape (not a tall strip, not a flat bar).
 * If even the smallest tile size cannot fit, use the smallest size with as many columns as fit, and the area scrolls.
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
    let tileW = Math.min(w, MAX_W);
    let tileH = Math.min(h, MAX_H);
    tileH = Math.min(tileH, tileW * ASPECT_TALL);
    tileW = Math.min(tileW, tileH * ASPECT_WIDE);
    const score = tileW * tileH;
    if (!best || score >= best.score) best = { cols, tileW, tileH, score };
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
    <span className={`inline-flex items-center gap-[0.3em] text-[clamp(0.8125rem,min(10cqh,8cqw),1.375rem)] font-semibold tabular-nums ${tone}`}>
      <Clock className="h-[1em] w-[1em]" />{formatClock(ms)}
    </span>
  );
}

/**
 * One table, same size every time so the zone reads as a tidy grid.
 * Every tile: icon, table number, then one info line.
 * Free = dashed outline on white, info line is the seat count ("4 Pax").
 * Busy = soft tint + status colour on the bottom edge, info lines are the amount and the timer.
 */
const TableCard = memo(function TableCard({ row, userId, onSelect }) {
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
      className={`relative block min-h-[6rem] cursor-pointer overflow-hidden rounded-2xl border-2 text-center transition-colors [container-type:size] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${
        busy ? `${s.card} hover:brightness-[0.98]` : 'border-dashed border-slate-300 bg-white hover:border-slate-500 hover:bg-slate-50'
      }`}
    >
      {busy && <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-[1.2cqh] min-h-1 ${s.bar}`} />}
      {key === 'ready' && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-pulse rounded-2xl ring-2 ring-st-ready/60" style={{ animationDuration: '1.8s' }} />}

      {/*
        Three fixed slots: icon on top, number in the middle, info at the bottom. The info slot is always
        two lines tall, so the table numbers line up across the row whether a tile is free (one line)
        or busy (amount + timer). The spacing is measured from the tile itself (cqh), so nothing touches the edges.
        (cq units on the button itself would look at the page, not the tile, hence this inner wrapper.)
      */}
      <span className="grid h-full w-full grid-rows-[auto_1fr_auto] justify-items-center px-[4cqw] pb-[5cqh] pt-[6cqh]">
        <span className={`flex h-[clamp(1.75rem,min(24cqh,20cqw),4rem)] w-[clamp(1.75rem,min(24cqh,20cqw),4rem)] items-center justify-center rounded-full ${busy ? s.wrap : 'bg-slate-100 text-slate-400'}`}>
          <UtensilsCrossed className="h-[52%] w-[52%]" strokeWidth={1.75} aria-hidden="true" />
        </span>

        <span className={`self-center text-[clamp(1.125rem,min(17cqh,13cqw),2.5rem)] font-semibold leading-none ${busy ? 'text-slate-900' : 'text-slate-700'}`}>{table.table_no}</span>

        <span className="flex h-[max(23cqh,2.1rem)] flex-col items-center justify-end gap-[1cqh]">
          {locked ? (
            <span className="flex items-center gap-[0.3em] text-[clamp(0.8125rem,min(10cqh,8cqw),1.375rem)] font-medium text-slate-500"><Lock className="h-[1em] w-[1em]" />{table.locked_by_name?.split(' ')[0]}</span>
          ) : showTimer ? (
            <>
              {amount > 0 && <span className="text-[clamp(0.875rem,min(11cqh,9cqw),1.5rem)] font-semibold leading-tight tabular-nums text-slate-900">₹{amount.toLocaleString('en-IN')}</span>}
              <Elapsed since={order.created_at} />
            </>
          ) : (
            table.capacity != null && <span className="text-[clamp(0.8125rem,min(10cqh,8cqw),1.375rem)] font-medium text-slate-500">{table.capacity} Pax</span>
          )}
        </span>
      </span>
    </button>
  );
});


/** Phone version of a table: flat and clean. Free = white (number, seats). Busy = soft tint (number, amount, timer). 45 min+ turns red. */
const MobileTableCard = memo(function MobileTableCard({ row, userId, onSelect }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const busy = key !== 'free';
  const now = useNow(1000);
  const ms = order?.created_at ? now - new Date(order.created_at).getTime() : null;
  const mins = ms == null ? 0 : ms / 60000;
  const late = busy && mins >= LATE_MIN;
  const warn = busy && !late && mins >= WARN_MIN;
  const amount = Number(order?.grand_total || order?.total_amount || order?.subtotal || 0);

  const look = late
    ? 'border-danger/50 bg-red-50'
    : busy
      ? `${s.card}`
      : 'border-slate-200 bg-white';
  const dot = late ? 'bg-danger' : busy ? s.dot : 'bg-st-free';
  const timerTone = late ? 'text-danger' : warn ? 'text-st-occupied' : 'text-slate-500';

  return (
    <button
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      aria-label={`${table.table_no}, ${s.label}${late ? ', waiting long' : ''}`}
      className={`relative flex min-h-[6rem] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${look}`}
    >
      <span aria-hidden="true" className={`absolute right-3 top-3 h-2 w-2 rounded-full ${dot}`} />

      <span className={`text-2xl leading-none tracking-tight ${busy ? 'font-extrabold text-slate-900' : 'font-bold text-slate-700'}`}>{table.table_no}</span>

      {busy && amount > 0 ? (
        <span className="text-[15px] font-bold tabular-nums leading-none text-slate-900">₹{amount.toLocaleString('en-IN')}</span>
      ) : (
        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-400">
          <Users size={14} aria-hidden="true" />{table.capacity != null ? `${table.capacity} Pax` : '—'}
        </span>
      )}

      {locked ? (
        <span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><Lock size={12} />{table.locked_by_name?.split(' ')[0]}</span>
      ) : busy && ms != null ? (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${timerTone}`}>
          <Clock size={12} aria-hidden="true" />{formatClock(ms)}
        </span>
      ) : null}
    </button>
  );
});

/** Phone version of the whole screen: status chips, zone chips, then two columns of tables. (Search is in the header.) */
function MobileTables({ rows, matching, floors, activeFloor, onZone, shown, status, setStatus, filtering, userId, onSelect }) {
  const count = (k) => rows.filter((r) => r.key === k).length;
  const chip = 'flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition active:scale-95';
  const floorOf = (r) => r.table.floor || 'Other';

  return (
    <>
      <div className="shrink-0 space-y-2 bg-gradient-to-b from-white to-[#fbfaf8] px-3 pb-2.5 pt-2.5">
        <nav aria-label="Zones" className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none]">
          {floors.map((z) => {
            const Icon = ZONE_ICONS[z] || LayoutGrid;
            const on = z === activeFloor;
            return (
              <button
                key={z}
                type="button"
                aria-pressed={on}
                onClick={() => onZone(z)}
                className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition active:scale-95 ${on ? 'border-transparent bg-primary text-white' : 'border-slate-200 bg-white text-slate-700'}`}
              >
                <Icon size={16} aria-hidden="true" className={on ? 'text-white' : 'text-slate-400'} />
                {z}
                {filtering && <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'}`}>{matching.filter((r) => floorOf(r) === z).length}</span>}
              </button>
            );
          })}
        </nav>

        {/* Status filter: tap a chip to filter, tap it again to clear (no "All" chip needed). */}
        <div role="group" aria-label="Filter tables by status" className="-mx-3 flex items-center gap-1.5 overflow-x-auto px-3 [scrollbar-width:none]">
          <span className="mr-1 shrink-0 text-xs font-semibold text-slate-400">{rows.length} tables</span>
          {STATUS_ORDER.map((k) => {
            const n = count(k);
            const on = status === k;
            if (n === 0 && !on) return null;
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => setStatus(on ? 'all' : k)} className={`${chip} ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-transparent bg-slate-100 text-slate-600'}`}>
                <span className={`h-2 w-2 rounded-full ${STATUS[k].dot} ${k === 'ready' ? 'animate-pulse' : ''}`} />
                {STATUS[k].label} <span className="tabular-nums opacity-70">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label={activeFloor} className="min-h-0 flex-1 touch-scroll px-3 pb-5 pt-2.5">
        {shown.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5">
            {shown.map((row) => <MobileTableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
          </div>
        ) : (
          <p className="px-4 py-14 text-center text-sm text-slate-400">
            {filtering ? `No tables match in ${activeFloor}. Try another zone, or clear the search or status filter.` : `No tables in ${activeFloor}.`}
          </p>
        )}
      </section>
    </>
  );
}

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
      className={`relative flex min-w-[10.5rem] shrink-0 cursor-pointer flex-col gap-2 rounded-xl border-2 px-4 py-3.5 text-left transition-colors active:scale-[0.98] md:min-w-0 ${
        active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
      } ${dim ? 'opacity-45' : ''}`}
    >
      <span className="flex items-center gap-2.5 text-base font-semibold">
        <Icon size={20} className={active ? 'text-accent' : 'text-slate-400'} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{floor}</span>
        {filtering && (
          <span className={`rounded-full px-2 text-sm font-semibold tabular-nums ${active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'}`}>{matches}</span>
        )}
      </span>
      <span className={`text-sm font-medium tabular-nums ${active ? 'text-white/70' : 'text-slate-500'}`}>{freeCount} free · {busyCount} busy</span>
      <span aria-hidden="true" className={`h-1.5 overflow-hidden rounded-full ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
        <span className="block h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
      </span>
    </button>
  );
}

export default function TableGrid({ rows, userId, onSelect }) {
  const mobile = useIsMobile();
  const query = useServerStore((st) => st.tableQuery); // shared with the phone header search
  const setQuery = useServerStore((st) => st.setTableQuery);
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

  if (mobile) {
    return (
      <MobileTables
        rows={rows} matching={matching} floors={floors} activeFloor={activeFloor} onZone={setSelected} shown={shown}
        status={status} setStatus={setStatus} filtering={filtering} userId={userId} onSelect={onSelect}
      />
    );
  }

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pt-3 sm:px-6">
        <div className="min-w-0 flex-1"><StatusStrip rows={rows} value={status} onChange={setStatus} /></div>
        <label className="flex h-12 w-full min-w-0 items-center rounded-lg border border-slate-200 bg-white px-4 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-64">
          <Search size={20} className="mr-2.5 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search table" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400" />
        </label>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-4 pt-3 sm:px-6 md:flex-row">
        <nav aria-label="Zones" className="flex shrink-0 gap-2 overflow-x-auto md:w-60 md:flex-col md:overflow-y-auto md:overflow-x-hidden">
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

        <section ref={areaRef} aria-label={activeFloor} className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          {shown.length > 0 ? (
            <div
              className="grid gap-4"
              style={fit
                ? { gridTemplateColumns: `repeat(${fit.cols}, minmax(0, 1fr))`, gridAutoRows: `${fit.tileH}px`, maxWidth: `${fit.cols * fit.tileW + GAP * (fit.cols - 1)}px` }
                : { gridTemplateColumns: 'repeat(auto-fill, minmax(7.5rem, 1fr))' }}
            >
              {shown.map((row) => <TableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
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