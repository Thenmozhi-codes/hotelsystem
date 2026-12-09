import { memo, useMemo, useState } from 'react';
import { CalendarDays, Clock, Fan, Leaf, LayoutGrid, Lock, Search, Snowflake, Users } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { useServerStore } from '../store';
import { formatClock, STATUS } from '../tableStatus';
import { motion } from 'motion/react';
import TableArt from './TableArt';
import StatusStrip from './StatusStrip';

const ZONE_ICONS = {
  'AC Hall': { Icon: Snowflake, color: 'text-sky-500' },
  Garden: { Icon: Leaf, color: 'text-emerald-500' },
  'Non-AC Hall': { Icon: Fan, color: 'text-teal-500' },
};

const reservedTime = (table) => {
  const d = new Date(table.reserved_at ?? table.updated_at);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toUpperCase();
};

const WARN_MIN = 30;
const LATE_MIN = 45;

/** Timer colour grows with waiting time: normal, amber after 30 min, red after 45 min. */
const timerTone = (mins) => (mins >= LATE_MIN ? 'text-red-600' : mins >= WARN_MIN ? 'text-amber-600' : 'text-slate-700');

function Elapsed({ since }) {
  const now = useNow(1000);
  const ms = now - new Date(since).getTime();
  return <span className={`tabular-nums ${timerTone(ms / 60000)}`}>{formatClock(ms)}</span>;
}

const TableCard = memo(function TableCard({ row, userId, onSelect }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const showTimer = order?.created_at && (key === 'occupied' || key === 'bill');
  const now = useNow(15_000);
  const mins = showTimer ? (now - new Date(order.created_at).getTime()) / 60000 : 0;
  const late = showTimer && mins >= LATE_MIN;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.93 }}
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-2 py-1.5 [&>.relative]:h-[72px] shadow-sm transition-shadow hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 ${s.card} ${late ? 'ring-2 ring-red-400' : ''}`}
    >
      {key === 'ready' && (
        <span
          className="pointer-events-none absolute inset-0 animate-pulse rounded-2xl ring-2 ring-purple-400"
          style={{ animationDuration: '1.6s' }}
        />
      )}
      {locked && (
        <span className="absolute left-2 top-2 flex items-center gap-1 text-xs font-bold text-red-700">
          <Lock size={12} />{table.locked_by_name?.split(' ')[0]}
        </span>
      )}
      <TableArt seats={table.capacity} art={s.art} round={table.floor === 'Garden'}>
        <span className="text-xl font-extrabold leading-none">{table.table_no}</span>
        <span className="mt-1 flex items-center gap-0.5 text-xs font-bold leading-none text-slate-500"><Users size={12} />{table.capacity}</span>
      </TableArt>

      {key === 'free' || key === 'ready' ? (
        <span className={`flex items-center gap-1.5 rounded-full px-4 py-1 text-[13px] font-bold ${s.pill}`}>
          {key === 'ready' && <s.Icon size={14} />}{s.label}
        </span>
      ) : (
        <div className="flex flex-col items-center gap-0.5">
          <span className={`flex items-center gap-1 text-[13px] font-bold ${s.text}`}><s.Icon size={14} />{s.label}</span>
          {showTimer ? (
            <span className="flex flex-wrap items-center justify-center gap-x-2">
              <span className="flex items-center gap-1 text-[13px] font-bold"><Clock size={13} className="text-slate-500" /><Elapsed since={order.created_at} /></span>
              {Number(order.grand_total || order.total_amount) > 0 && (
                <span className="text-sm font-extrabold tabular-nums text-slate-900">₹{Number(order.grand_total || order.total_amount).toLocaleString('en-IN')}</span>
              )}
            </span>
          ) : key === 'reserved' && reservedTime(table) ? (
            <span className="flex items-center gap-1 text-[13px] font-bold text-slate-700"><CalendarDays size={13} className="text-slate-500" />{reservedTime(table)}</span>
          ) : null}
        </div>
      )}
    </motion.button>
  );
});

function ListRow({ row, userId, onSelect }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const amount = Number(order?.grand_total || order?.total_amount || order?.subtotal || 0);
  return (
    <button
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      className="grid w-full cursor-pointer grid-cols-[1.2fr_1fr_.8fr_1.2fr_1fr_1fr] items-center gap-3 border-b border-slate-100 px-5 py-3 text-left text-sm transition-colors last:border-0 hover:bg-orange-50/50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="flex items-center gap-3 font-extrabold text-slate-900">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white ${s.body}`}>{table.table_no}</span>
        {locked && <Lock size={13} className="text-red-600" />}
      </span>
      <span className="text-slate-600">{table.floor}</span>
      <span className="flex items-center gap-1 text-slate-600"><Users size={14} />{table.capacity}</span>
      <span><span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${s.pill}`}><s.Icon size={12} />{s.label}</span></span>
      <span className="font-semibold text-slate-600">{order?.created_at ? <span className="flex items-center gap-1"><Clock size={13} /><Elapsed since={order.created_at} /></span> : key === 'reserved' ? reservedTime(table) : '—'}</span>
      <span className="text-right font-extrabold text-slate-900">{amount ? `₹${amount.toLocaleString('en-IN')}` : '—'}</span>
    </button>
  );
}

export default function TableGrid({ rows, userId, onSelect, toolbar }) {
  const tableView = useServerStore((s) => s.tableView);
  const [zone, setZone] = useState('All');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const columns = useMemo(() => [...new Set(rows.map((r) => r.table.floor || 'Other'))], [rows]);
  const phoneZone = zone === 'All' ? columns[0] : zone;
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byStatus = status === 'all' ? rows : rows.filter((r) => r.key === status);
    return q ? byStatus.filter((r) => r.table.table_no.toLowerCase().includes(q)) : byStatus;
  }, [rows, query, status]);
  const inColumn = (list, z) => list.filter((r) => (r.table.floor || 'Other') === z);

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pt-3 sm:px-6">
        {toolbar}
        <div className="min-w-0 flex-1"><StatusStrip rows={rows} value={status} onChange={setStatus} /></div>
        <label className="flex h-12 w-full items-center rounded-full border border-slate-200 bg-white px-4 shadow-sm focus-within:border-orange-400 sm:w-48">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search table" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400" />
          <Search size={18} className="text-slate-400" />
        </label>
      </div>

      {tableView === 'grid' && (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-4 pt-2 md:hidden">
          {columns.map((z) => (
            <button key={z} type="button" onClick={() => setZone(z)} className={`h-12 shrink-0 rounded-full border px-4 text-sm font-bold ${phoneZone === z ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
              {z} ({inColumn(visible, z).length})
            </button>
          ))}
        </div>
      )}

      <div className={`min-h-0 flex-1 px-4 pb-2 pt-2 sm:px-6 ${tableView === 'grid' ? 'flex flex-col overflow-y-auto md:overflow-x-auto md:overflow-y-hidden' : 'overflow-y-auto'}`}>
        {tableView === 'grid' ? (
          <div className="md:grid md:min-h-0 md:flex-1 md:auto-cols-[minmax(14rem,1fr)] md:grid-flow-col md:grid-rows-[minmax(0,1fr)] md:gap-4">
            {columns.map((z) => {
              const { Icon, color } = ZONE_ICONS[z] || { Icon: LayoutGrid, color: 'text-slate-500' };
              const list = inColumn(visible, z);
              return (
                <section key={z} className={`min-h-0 flex-col md:flex ${phoneZone === z ? 'flex' : 'hidden'}`}>
                  <h3 className="hidden shrink-0 items-center gap-2 border-b border-slate-200 pb-1 text-sm font-bold text-slate-700 md:flex">
                    <Icon size={16} className={color} />{z} ({list.length})
                  </h3>
                  <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2 pt-2 md:overflow-y-auto">
                    {list.map((row) => <TableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
                    {list.length === 0 && <p className="col-span-2 py-8 text-center text-sm text-slate-400">No tables found.</p>}
                  </div>
                </section>
              );
            })}
          </div>
        ) : visible.length === 0 ? (
          <p className="py-16 text-center text-slate-400">No tables found.</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-[1.2fr_1fr_.8fr_1.2fr_1fr_1fr] gap-3 border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span>Table</span><span>Zone</span><span>Seats</span><span>Status</span><span>Time</span><span className="text-right">Amount</span>
            </div>
            {visible.map((row) => <ListRow key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
          </div>
        )}
      </div>
    </>
  );
}
