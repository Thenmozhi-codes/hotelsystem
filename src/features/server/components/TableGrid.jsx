import { memo, useMemo, useState } from 'react';
import { Clock, Fan, Grid3x3, Leaf, LayoutGrid, Lock, Search, Snowflake, Square } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { formatClock, STATUS } from '../tableStatus';
import { motion } from 'motion/react';
import StatusStrip from './StatusStrip';
import TableArt from './TableArt';
import TableSummary from './TableSummary';

const ZONE_ICONS = {
  'AC Hall': { Icon: Snowflake, color: 'text-sky-500' },
  Garden: { Icon: Leaf, color: 'text-emerald-500' },
  'Non-AC Hall': { Icon: Fan, color: 'text-teal-500' },
};

const WARN_MIN = 30;
const LATE_MIN = 45;

function Elapsed({ since }) {
  const now = useNow(1000);
  const ms = now - new Date(since).getTime();
  const mins = ms / 60000;
  const tone = mins >= LATE_MIN ? 'bg-red-600 text-white' : mins >= WARN_MIN ? 'bg-amber-100 text-amber-700' : 'bg-white/80 text-slate-700';
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${tone}`}><Clock size={11} />{formatClock(ms)}</span>;
}

/** Normal card: table drawing with the number on it, then timer and bill when busy.
 *  Compact card (many tables): no drawing, just number, status dot, timer and amount. */
const TableCard = memo(function TableCard({ row, userId, onSelect, compact }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const showTimer = order?.created_at && (key === 'occupied' || key === 'bill' || key === 'ready');
  const amount = Number(order?.grand_total || order?.total_amount || order?.subtotal || 0);
  const now = useNow(15_000);
  const mins = showTimer ? (now - new Date(order.created_at).getTime()) / 60000 : 0;
  const late = showTimer && mins >= LATE_MIN;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      className={`relative flex ${compact ? 'min-h-[4.25rem] justify-between p-1.5' : 'items-center justify-center gap-1 p-2'} cursor-pointer flex-col overflow-hidden rounded-2xl border text-left shadow-sm transition-shadow hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 ${s.card} ${late ? 'ring-2 ring-red-400' : ''}`}
    >
      {key === 'ready' && (
        <span className="pointer-events-none absolute inset-0 animate-pulse rounded-2xl ring-2 ring-purple-400" style={{ animationDuration: '1.6s' }} />
      )}

      {compact ? (
        <>
          <div className="flex items-start justify-between gap-2">
            <span className="text-xl font-extrabold leading-none text-slate-900">{table.table_no}</span>
          </div>
          <div className="mt-1 flex flex-col gap-1">
            <span className={`flex items-center gap-1.5 text-sm font-bold ${s.text}`}>
              {locked ? <><Lock size={13} />{table.locked_by_name?.split(' ')[0]}</> : <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} title={s.label} />}
            </span>
            {showTimer && (
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Elapsed since={order.created_at} />
                {amount > 0 && <span className="text-sm font-extrabold tabular-nums text-slate-900">₹{amount.toLocaleString('en-IN')}</span>}
              </span>
            )}
          </div>
        </>
      ) : (
        <>
          <TableArt seats={table.capacity} art={s.art} round={table.floor === 'Garden'} height={56}>
            <span className="text-xl font-extrabold leading-none">{table.table_no}</span>
          </TableArt>
          {locked && (
            <span className="flex items-center gap-1.5 text-sm font-bold text-red-700"><Lock size={13} />{table.locked_by_name?.split(' ')[0]}</span>
          )}
          {showTimer && (
            <span className="flex flex-wrap items-center justify-center gap-x-1.5">
              <Elapsed since={order.created_at} />
              {amount > 0 && <span className="text-sm font-extrabold tabular-nums text-slate-900">₹{amount.toLocaleString('en-IN')}</span>}
            </span>
          )}
        </>
      )}
    </motion.button>
  );
});

export default function TableGrid({ rows, userId, onSelect, summary = false }) {
  const [zone, setZone] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [compactPref, setCompactPref] = useState(null); // null = automatic

  const columns = useMemo(() => [...new Set(rows.map((r) => r.table.floor || 'Other'))], [rows]);
  const activeZone = columns.includes(zone) ? zone : columns[0];
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byStatus = status === 'all' ? rows : rows.filter((r) => r.key === status);
    return q ? byStatus.filter((r) => r.table.table_no.toLowerCase().includes(q)) : byStatus;
  }, [rows, query, status]);
  // Searching looks across every zone; otherwise only the selected zone is shown.
  const inColumn = (list, z) => list.filter((r) => (r.table.floor || 'Other') === z);

  const shown = query.trim() ? visible : inColumn(visible, activeZone);
  // Many tables in one zone -> smaller cards automatically; the button overrides it.
  const compact = compactPref ?? shown.length > 48;

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pt-3 sm:px-6">
        <div className="min-w-0 flex-1"><StatusStrip rows={query.trim() ? rows : inColumn(rows, activeZone)} value={status} onChange={setStatus} /></div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
        <label className="flex h-12 min-w-0 flex-1 items-center rounded-full border border-slate-200 bg-white px-4 shadow-sm focus-within:border-orange-400 sm:w-48 sm:flex-none">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search table" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400" />
          <Search size={18} className="text-slate-400" />
        </label>
        <button type="button" onClick={() => setCompactPref(!compact)} aria-label={compact ? 'Large cards' : 'Compact cards'} title={compact ? 'Large cards' : 'Compact cards'} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm active:scale-95">
          {compact ? <Square size={18} /> : <Grid3x3 size={18} />}
        </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-2 pt-2 sm:px-6 md:flex-row md:gap-4">
        <nav aria-label="Zones" className="flex shrink-0 gap-2 overflow-x-auto pb-2 md:w-48 md:flex-col md:overflow-y-auto md:overflow-x-visible md:border-r md:border-slate-200 md:pb-0 md:pr-3">
          {columns.map((z) => ({ id: z, label: z, ...(ZONE_ICONS[z] || { Icon: LayoutGrid, color: 'text-slate-500' }) })).map(({ id: z, label, Icon, color }) => {
            const all = inColumn(rows, z);
            const busy = all.filter((r) => r.key !== 'free').length;
            const ready = all.filter((r) => r.key === 'ready').length;
            const pct = (busy / Math.max(1, all.length)) * 100;
            const on = activeZone === z && !query.trim();
            return (
              <button
                key={z}
                type="button"
                aria-pressed={on}
                onClick={() => { setZone(z); setQuery(''); }}
                className={`group relative flex shrink-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all active:scale-95 md:w-full ${on ? 'border-orange-600 bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25' : 'border-slate-200 bg-white text-slate-800 hover:border-orange-300 hover:bg-orange-50/40'}`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${on ? 'bg-white/20' : 'bg-orange-50'}`}>
                  <Icon size={20} className={on ? 'text-white' : color} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block whitespace-nowrap text-[15px] font-bold leading-tight">{label}</span>
                  <span className={`mt-0.5 block whitespace-nowrap text-xs font-semibold ${on ? 'text-orange-50' : 'text-slate-500'}`}>
                    {`${all.length - busy} free · ${busy} busy`}
                  </span>
                  <span className={`mt-1.5 block h-1.5 overflow-hidden rounded-full ${on ? 'bg-white/30' : 'bg-slate-200'}`}>
                    <span className={`block h-full rounded-full transition-all ${on ? 'bg-white' : pct >= 80 ? 'bg-red-500' : 'bg-orange-500'}`} style={{ width: `${pct}%` }} />
                  </span>
                </span>
                {ready > 0 && (
                  <span title={`${ready} food ready`} className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 animate-pulse items-center justify-center rounded-full border-2 border-white bg-purple-600 px-1 text-[10px] font-extrabold text-white">{ready}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="min-h-0 flex-1 overflow-y-auto pt-1 md:pt-0">
          <div className={`grid ${compact ? 'grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-1.5' : 'grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2'} content-start p-1`}>
            {shown.map((row) => <TableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} compact={compact} />)}
          </div>
          {shown.length === 0 && <p className="py-16 text-center text-slate-400">No tables found.</p>}
        </div>
      </div>
      {summary && <TableSummary rows={query.trim() ? rows : inColumn(rows, activeZone)} />}
    </>
  );
}
