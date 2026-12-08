import { memo, useMemo, useState } from 'react';
import { CalendarDays, Clock, Fan, Layers, Leaf, LayoutGrid, Lock, Search, Snowflake, Users } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { useServerStore } from '../store';
import { formatClock, STATUS, STATUS_ORDER } from '../tableStatus';
import TableArt from './TableArt';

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
    <button
      type="button"
      disabled={!table.is_active || locked}
      onClick={() => onSelect(table)}
      className={`relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-3 pb-2.5 pt-2.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${s.card} ${late ? 'ring-2 ring-red-400' : ''}`}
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
        <span className="mt-1 flex items-center gap-0.5 text-[11px] font-bold leading-none text-slate-500"><Users size={11} />{table.capacity}</span>
      </TableArt>

      {key === 'free' || key === 'ready' ? (
        <span className={`flex items-center gap-1.5 rounded-full px-4 py-1 text-[13px] font-bold ${s.pill}`}>
          {key === 'ready' && <s.Icon size={14} />}{s.label}
        </span>
      ) : (
        <div className="flex flex-col items-center gap-0.5">
          <span className={`flex items-center gap-1 text-[13px] font-bold ${s.text}`}><s.Icon size={14} />{s.label}</span>
          {showTimer ? (
            <span className="flex items-center gap-1 text-[13px] font-bold"><Clock size={13} className="text-slate-500" /><Elapsed since={order.created_at} /></span>
          ) : key === 'reserved' && reservedTime(table) ? (
            <span className="flex items-center gap-1 text-[13px] font-bold text-slate-700"><CalendarDays size={13} className="text-slate-500" />{reservedTime(table)}</span>
          ) : null}
        </div>
      )}
    </button>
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

export default function TableGrid({ rows, userId, onSelect }) {
  const tableView = useServerStore((s) => s.tableView);
  const [zone, setZone] = useState('All');
  const [query, setQuery] = useState('');

  const zones = useMemo(() => [...new Set(rows.map((r) => r.table.floor).filter(Boolean))], [rows]);
  const inZone = useMemo(() => rows.filter((r) => zone === 'All' || r.table.floor === zone), [rows, zone]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? inZone.filter((r) => r.table.table_no.toLowerCase().includes(q)) : inZone;
  }, [inZone, query]);

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-6 pt-4">
        <button
          type="button"
          onClick={() => setZone('All')}
          className={`flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold shadow-sm transition-colors ${zone === 'All' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}
        >
          <Layers size={16} /> All ({rows.length})
        </button>
        {zones.map((z) => {
          const { Icon, color } = ZONE_ICONS[z] || { Icon: LayoutGrid, color: 'text-slate-500' };
          const active = zone === z;
          return (
            <button
              key={z}
              type="button"
              onClick={() => setZone(z)}
              className={`flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold shadow-sm transition-colors ${active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}
            >
              <Icon size={16} className={active ? '' : color} /> {z} ({rows.filter((r) => r.table.floor === z).length})
            </button>
          );
        })}
        <label className="ml-auto flex w-full items-center rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-orange-400 sm:w-64">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search table (e.g., A1)"
            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
          />
          <Search size={16} className="text-slate-400" />
        </label>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 px-6 pb-1 pt-4 text-[13px] font-semibold text-slate-700">
        {STATUS_ORDER.map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${STATUS[k].dot}`} />
            {STATUS[k].label} ({inZone.filter((r) => r.key === k).length})
          </span>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-3">
        {visible.length === 0 ? (
          <p className="py-16 text-center text-slate-400">No tables found.</p>
        ) : tableView === 'grid' ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
            {visible.map((row) => <TableCard key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-[1.2fr_1fr_.8fr_1.2fr_1fr_1fr] gap-3 border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Table</span><span>Zone</span><span>Seats</span><span>Status</span><span>Time</span><span className="text-right">Amount</span>
            </div>
            {visible.map((row) => <ListRow key={row.table.id} row={row} userId={userId} onSelect={onSelect} />)}
          </div>
        )}
      </div>
    </>
  );
}
