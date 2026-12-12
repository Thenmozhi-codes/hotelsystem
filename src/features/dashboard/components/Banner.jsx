import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useActiveOrders } from '../../orders/hooks';
import { useTables } from '../../tables/hooks';
import { STATUS, STATUS_ORDER, statusOf } from '../../server/tableStatus';

/**
 * The floor, live. Every table in its zone, coloured with the same status colours the waiters and cashiers see
 * (free / occupied / billing / food ready), so the owner reads the room at a glance.
 * Tables and orders come from the same socket-synced caches the server screen uses, so it updates by itself.
 */
export function TableStatus() {
  const tablesQ = useTables();
  const ordersQ = useActiveOrders();
  const tables = tablesQ.data ?? [];
  const orders = ordersQ.data ?? [];

  const rows = tables.map((table) => ({ table, key: statusOf(table, orders.find((o) => o.table_id === table.id)) }));
  const counts = Object.fromEntries(STATUS_ORDER.map((k) => [k, rows.filter((r) => r.key === k).length]));
  const floors = [...new Set(rows.map((r) => r.table.floor || 'Other'))];
  const busy = rows.length - counts.free;

  return (
    <section aria-label="Tables right now" className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Tables right now</h2>
          <p className="mt-0.5 text-sm text-slate-500">{tablesQ.isPending ? 'Loading tables…' : `${busy} busy of ${rows.length}`}</p>
        </div>

        <ul className="flex flex-wrap gap-2">
          {STATUS_ORDER.map((k) => (
            <li key={k} className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${STATUS[k].wrap}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${STATUS[k].dot}`} aria-hidden="true" />
              {STATUS[k].label} <span className="tabular-nums">{counts[k]}</span>
            </li>
          ))}
        </ul>

        <Link to="/server" className="ml-auto flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-transform active:scale-95">
          Open table layout <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        {floors.map((floor) => {
          const inFloor = rows.filter((r) => (r.table.floor || 'Other') === floor);
          return (
            <div key={floor}>
              {floors.length > 1 && <h3 className="mb-2 text-sm font-semibold text-slate-600">{floor}</h3>}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-2">
                {inFloor.map(({ table, key }) => (
                  <div key={table.id} className={`flex h-16 flex-col items-center justify-center gap-0.5 rounded-lg border ${STATUS[key].card}`}>
                    <span className="text-lg font-bold leading-none text-slate-900">{table.table_no}</span>
                    <span className={`flex items-center gap-1 text-xs font-semibold ${STATUS[key].text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${STATUS[key].dot}`} aria-hidden="true" />{STATUS[key].label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {!tablesQ.isPending && rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No tables yet. Add them in Settings, Register table.</p>}
      </div>
    </section>
  );
}
