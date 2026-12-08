import { useState } from 'react';
import { BellRing, CalendarClock, CircleCheck, Clock, Fan, LayoutGrid, Lock, ReceiptText, Snowflake, Trees, Users } from 'lucide-react';
import { useActiveOrders } from '../../orders/hooks';
import { useNow } from '../../../shared/hooks/useNow';

const STATUS = {
  free: { label: 'Free', Icon: CircleCheck, card: 'border-emerald-300 bg-emerald-50', fill: 'bg-emerald-600' },
  occupied: { label: 'Occupied', Icon: Users, card: 'border-red-300 bg-red-50', fill: 'bg-red-600' },
  reserved: { label: 'Reserved', Icon: CalendarClock, card: 'border-amber-300 bg-amber-50', fill: 'bg-amber-600' },
  bill: { label: 'Bill pending', Icon: ReceiptText, card: 'border-blue-300 bg-blue-50', fill: 'bg-blue-600' },
  ready: { label: 'Food ready', Icon: BellRing, card: 'border-purple-400 bg-purple-50', fill: 'bg-purple-600' },
};
const ZONE_ICONS = { 'AC Hall': Snowflake, 'Non-AC Hall': Fan, Garden: Trees };

function statusOf(table, order) {
  if (order?.status === 'billing') return 'bill';
  if (order?.items?.some((i) => i.status === 'ready')) return 'ready';
  if (order || table.status === 'occupied') return 'occupied';
  return table.status === 'reserved' ? 'reserved' : 'free';
}

/** Top view: chairs split above and below the table. */
function TableArt({ seats, fill, round, children }) {
  const row = (count) => (
    <div className="flex justify-center gap-1.5">
      {Array.from({ length: count }, (_, i) => <span key={i} className={`h-3 w-7 rounded-full opacity-60 ${fill}`} />)}
    </div>
  );
  const top = Math.min(4, Math.ceil(seats / 2));
  return (
    <div className="space-y-1.5">
      {row(top)}
      <div className={`mx-auto flex flex-col items-center justify-center text-white shadow-lg ${fill} ${round ? 'h-24 w-24 rounded-full' : `h-20 rounded-2xl ${seats > 4 ? 'w-40' : 'w-28'}`}`}>{children}</div>
      {row(Math.min(4, Math.floor(seats / 2)))}
    </div>
  );
}

export default function TableGrid({ tables, userId, onSelect }) {
  const [zone, setZone] = useState('All');
  const orders = useActiveOrders().data || [];
  const now = useNow(30000);
  const rows = tables.map((table) => {
    const order = orders.find((o) => o.table_id === table.id);
    return { table, order, key: statusOf(table, order) };
  });
  const zones = ['All', ...new Set(tables.map((t) => t.floor).filter(Boolean))];
  const inZone = (z) => rows.filter((r) => z === 'All' || r.table.floor === z);

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
      <div className="flex shrink-0 gap-3 overflow-x-auto">
        {zones.map((z) => {
          const Icon = ZONE_ICONS[z] || LayoutGrid;
          return (
            <button key={z} onClick={() => setZone(z)} className={`flex min-w-40 flex-1 cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-sm ${zone === z ? 'bg-slate-900 text-white' : 'bg-white'}`}>
              <Icon size={26} />
              <span>
                <span className="block font-extrabold">{z}</span>
                <span className="text-xs">{inZone(z).filter((r) => r.key === 'free').length} of {inZone(z).length} free</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 flex-wrap gap-2 text-sm font-semibold">
        {Object.entries(STATUS).map(([key, { label, Icon, fill }]) => (
          <span key={key} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3">
            <span className={`rounded-full p-1.5 text-white ${fill}`}><Icon size={14} /></span>
            {label} {inZone(zone).filter((r) => r.key === key).length}
          </span>
        ))}
      </div>

      <div className="grid flex-1 auto-rows-[minmax(11rem,1fr)] grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3 overflow-y-auto">
        {inZone(zone).map(({ table, order, key }) => {
          const { label, Icon, card, fill } = STATUS[key];
          const locked = table.is_locked && table.lock_holder_id !== userId;
          const mins = order ? Math.max(0, Math.floor((new Date(now) - new Date(order.created_at)) / 60000)) : 0;
          return (
            <button key={table.id} disabled={!table.is_active || locked} onClick={() => onSelect(table)} className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 p-3 transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${card}`}>
              <span className={`absolute right-3 top-3 rounded-full p-1.5 text-white ${fill} ${key === 'ready' ? 'animate-bounce' : ''}`}><Icon size={16} /></span>
              {locked && <span className="absolute left-3 top-3 flex items-center gap-1 text-xs font-bold text-red-700"><Lock size={14} />{table.locked_by_name}</span>}
              <TableArt seats={table.capacity} fill={fill} round={table.floor === 'Garden'}>
                <span className="text-xl font-extrabold">{table.table_no}</span>
                <span className="flex items-center gap-1 text-xs"><Users size={12} />{table.capacity}</span>
              </TableArt>
              {order ? (
                <span className="flex gap-3 text-sm font-extrabold">
                  <span>₹{Number(order.grand_total || order.total_amount || order.subtotal || 0).toLocaleString('en-IN')}</span>
                  <span className={`flex items-center gap-1 ${mins >= 30 ? 'text-red-700' : ''}`}><Clock size={14} />{mins}m</span>
                </span>
              ) : <span className="text-sm font-semibold">{label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
