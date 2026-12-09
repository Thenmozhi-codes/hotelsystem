import { STATUS } from '../tableStatus';

const ITEMS = [
  { id: 'total', label: 'Total tables' },
  { id: 'free', label: 'Free' },
  { id: 'occupied', label: 'Occupied' },
  { id: 'bill', label: 'Billing' },
  { id: 'ready', label: 'Food ready' },
];

/** Bottom bar of the table screen: total tables and one live count per status. */
export default function TableSummary({ rows }) {
  const count = (id) => (id === 'total' ? rows.length : rows.filter((r) => r.key === id).length);
  return (
    <div className="mx-4 mb-3 mt-1 shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 sm:mx-6 [@media(max-height:700px)]:hidden">
      <dl className="grid grid-cols-3 gap-x-4 gap-y-2 sm:grid-cols-5 sm:gap-x-0 sm:divide-x sm:divide-slate-200">
        {ITEMS.map(({ id, label }) => (
          <div key={id} className="flex items-center gap-2.5 sm:px-5 sm:first:pl-0">
            <dd className="order-1 text-2xl font-semibold leading-none tabular-nums text-slate-900">{count(id)}</dd>
            <dt className="order-2 flex items-center gap-1.5 text-sm font-medium text-slate-500">
              {id !== 'total' && <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS[id].dot}`} />}
              {label}
            </dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
