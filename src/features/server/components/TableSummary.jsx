import { STATUS } from '../tableStatus';

/** Decorative table-and-chairs picture for the summary bar. */
function Illustration() {
  return (
    <svg viewBox="0 0 150 86" className="h-full w-auto" aria-hidden="true">
      <ellipse cx="75" cy="80" rx="62" ry="5" fill="#000" opacity=".06" />
      {/* plant */}
      <rect x="86" y="40" width="3" height="16" rx="1.5" fill="#6f9a6a" />
      <ellipse cx="82" cy="36" rx="6" ry="9" fill="#7fae78" transform="rotate(-25 82 36)" />
      <ellipse cx="94" cy="34" rx="6" ry="9" fill="#8bbb82" transform="rotate(25 94 34)" />
      <rect x="84" y="52" width="10" height="7" rx="2" fill="#f4a58a" />
      {/* table */}
      <ellipse cx="75" cy="58" rx="34" ry="8" fill="#ea5a4a" />
      <rect x="73" y="58" width="4" height="18" fill="#c94434" />
      <ellipse cx="75" cy="77" rx="12" ry="3" fill="#c94434" />
      {/* chairs */}
      <g fill="#e2534a">
        <rect x="22" y="38" width="12" height="30" rx="5" />
        <rect x="24" y="62" width="20" height="8" rx="4" />
        <rect x="116" y="38" width="12" height="30" rx="5" />
        <rect x="106" y="62" width="20" height="8" rx="4" />
      </g>
      <g stroke="#c94434" strokeWidth="2.5" strokeLinecap="round">
        <path d="M28 70v10M40 70v10M122 70v10M110 70v10" />
      </g>
    </svg>
  );
}

const ITEMS = [
  { id: 'total', label: 'Total Tables' },
  { id: 'free', label: 'Free' },
  { id: 'occupied', label: 'Occupied' },
  { id: 'bill', label: 'In Service' },
  { id: 'ready', label: 'Food Ready' },
];

/** Bottom bar of the table screen: total tables and one live count per status. */
export default function TableSummary({ rows }) {
  const count = (id) => (id === 'total' ? rows.length : rows.filter((r) => r.key === id).length);
  return (
    <div className="mx-4 mb-3 mt-1 flex shrink-0 [@media(max-height:700px)]:hidden items-center gap-4 overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-orange-50 to-red-100/70 px-4 py-2.5 sm:mx-6">
      <dl className="grid flex-1 grid-cols-3 gap-x-4 gap-y-2 sm:grid-cols-5 sm:gap-x-0 sm:divide-x sm:divide-orange-200/70">
        {ITEMS.map(({ id, label }) => (
          <div key={id} className="flex items-center gap-2 sm:px-4 sm:first:pl-0">
            {id === 'total' ? (
              <span className="text-2xl font-extrabold tabular-nums text-slate-900">{count(id)}</span>
            ) : (
              <>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS[id].dot}`} />
                <span className="text-2xl font-extrabold tabular-nums text-slate-900">{count(id)}</span>
              </>
            )}
            <dt className="text-xs font-semibold leading-tight text-slate-600">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="hidden h-14 shrink-0 md:block"><Illustration /></div>
    </div>
  );
}
