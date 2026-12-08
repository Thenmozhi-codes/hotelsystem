import { useMemo } from 'react';
import { CircleCheck, ConciergeBell, Clock, Users, BellRing } from 'lucide-react';
import { useActiveOrders } from '../../orders/hooks';
import { statusOf } from '../tableStatus';
import ModeToggle from './ModeToggle';
import TableGrid from './TableGrid';
import TakeawayList from './TakeawayList';
import { useServerStore } from '../store';

function TableGlyph() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12" fill="none">
      <ellipse cx="24" cy="18" rx="17" ry="7" fill="#fff" fillOpacity=".95" />
      <rect x="22.5" y="18" width="3" height="19" rx="1.5" fill="#fff" fillOpacity=".9" />
      <ellipse cx="24" cy="38" rx="9" ry="2.5" fill="#fff" fillOpacity=".8" />
    </svg>
  );
}

const CARDS = [
  { key: 'free', label: 'Free', Icon: CircleCheck, wrap: 'bg-emerald-100 text-emerald-600' },
  { key: 'occupied', label: 'Occupied', Icon: Users, wrap: 'bg-red-100 text-red-500' },
  { key: 'reserved', label: 'Reserved', Icon: Clock, wrap: 'bg-yellow-100 text-yellow-600' },
  { key: 'bill', label: 'In Service', Icon: ConciergeBell, wrap: 'bg-blue-100 text-blue-500' },
  { key: 'ready', label: 'Food Ready', Icon: BellRing, wrap: 'bg-purple-100 text-purple-500' },
];

/** The server's table screen: stat cards, mode pill, zone filters and the table grid / list. */
export default function TableManagement({ tables, userId, onSelect, takeawayOrders, onNewTakeaway, onOpenTakeaway }) {
  const mode = useServerStore((s) => s.mode);
  const orders = useActiveOrders().data ?? [];

  const rows = useMemo(
    () => tables.map((table) => {
      const order = orders.find((o) => o.table_id === table.id);
      return { table, order, key: statusOf(table, order) };
    }),
    [tables, orders]
  );
  const count = (k) => rows.filter((r) => r.key === k).length;

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#fbfaf8]">
      <div className="shrink-0 space-y-3 px-6 pt-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-[1.25fr_repeat(5,1fr)]">
          <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-orange-600 to-orange-700 px-5 py-3 text-white shadow-lg shadow-orange-500/30 md:col-span-1">
            <TableGlyph />
            <div>
              <p className="text-sm font-semibold opacity-95">All Tables</p>
              <p className="text-4xl font-extrabold leading-none">{rows.length}</p>
            </div>
          </div>
          {CARDS.map(({ key, label, Icon, wrap }) => (
            <div key={key} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${wrap}`}><Icon size={22} /></span>
              <div>
                <p className="text-sm font-semibold text-slate-600">{label}</p>
                <p className="text-3xl font-extrabold leading-none text-slate-900">{count(key)}</p>
              </div>
            </div>
          ))}
        </div>
        <ModeToggle />
      </div>

      {mode === 'dinein' ? (
        <TableGrid rows={rows} userId={userId} onSelect={onSelect} />
      ) : (
        <TakeawayList orders={takeawayOrders} onNew={onNewTakeaway} onOpen={onOpenTakeaway} />
      )}
    </div>
  );
}
