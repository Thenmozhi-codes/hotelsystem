import { tokenOf } from '../../../shared/lib/takeawayToken';
import { useMemo, useState } from 'react';
import { Banknote, Clock, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { formatClock } from '../tableStatus';

const WARN_MIN = 30;
const LATE_MIN = 45;

const TABS = [['all', 'All'], ['dine_in', 'Dine-In'], ['takeaway', 'Takeaway']];

/**
 * Every running order as a grid of cards (same look as the table screen). A normal screen, not a popup:
 * tap a card to jump straight into that order. The Back / Tables buttons in the dock leave it.
 */
export default function OpenOrdersView({ orders, tables, onOpen, onPay }) {
  const [tab, setTab] = useState('all');
  const now = useNow(1000);
  const tableNo = useMemo(() => Object.fromEntries(tables.map((t) => [t.id, t.table_no])), [tables]);
  const count = (id) => orders.filter((o) => id === 'all' || o.order_type === id).length;
  const rows = useMemo(
    () => orders
      .filter((o) => tab === 'all' || o.order_type === tab)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    [orders, tab]
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#fbfaf8]">
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-3 pt-3 sm:px-6 [scrollbar-width:none]">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold md:h-12 md:gap-2.5 md:rounded-lg md:text-base transition-colors active:scale-[0.97] ${tab === id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
          >
            {label} <span className="tabular-nums opacity-60">{count(id)}</span>
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3 sm:px-6 [scrollbar-width:thin]">
        {rows.length === 0 ? (
          <p className="py-16 text-center text-lg text-slate-400">No open orders.</p>
        ) : (
          <div className="grid gap-3 md:gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${onPay ? '24rem' : '17rem'}), 1fr))` }}>
            {rows.map((o) => {
              const takeaway = o.order_type === 'takeaway';
              const amount = Number(o.grand_total || o.total_amount || o.subtotal || 0);
              const Icon = takeaway ? ShoppingBag : UtensilsCrossed;
              const ms = o.created_at ? now - new Date(o.created_at).getTime() : 0;
              const mins = ms / 60000;
              const tone = mins >= LATE_MIN ? 'text-danger' : mins >= WARN_MIN ? 'text-st-occupied' : 'text-slate-500';
              const n = o.items?.length ?? 0;
              return (
                <div
                  key={o.id}
                  className={`relative flex min-h-[5.75rem] items-stretch overflow-hidden rounded-2xl border-2 text-left md:min-h-[7.5rem] transition-colors ${takeaway ? 'border-emerald-200 bg-emerald-50/60 active:bg-emerald-50' : 'border-st-occupied/40 bg-st-occupied-soft active:brightness-[0.98]'}`}
                >
                  <button type="button" onClick={() => onOpen(o)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 p-3 text-left active:scale-[0.99] md:gap-4 md:p-4">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white md:h-14 md:w-14 ${takeaway ? 'bg-emerald-600' : 'bg-st-occupied'}`}><Icon size={26} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-bold text-slate-900 md:text-xl">{takeaway ? `Takeaway ${tokenOf(o) ?? `#${o.order_number}`}` : `Table ${tableNo[o.table_id] ?? '?'}`}</span>
                      <span className="mt-0.5 block text-sm font-semibold capitalize text-slate-500">{o.status} · {n} {n === 1 ? 'item' : 'items'}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-lg font-bold tabular-nums text-slate-900 md:text-xl">{amount ? `₹${amount.toLocaleString('en-IN')}` : '—'}</span>
                      {o.created_at && <span className={`mt-0.5 flex items-center justify-end gap-1 text-sm font-semibold tabular-nums ${tone}`}><Clock size={14} />{formatClock(ms)}</span>}
                    </span>
                  </button>
                  {onPay && (
                    <button type="button" onClick={() => onPay(o)} aria-label="Payment" className="flex w-16 shrink-0 cursor-pointer flex-col md:w-20 items-center justify-center gap-1 border-l-2 border-black/10 bg-slate-900 text-sm font-bold text-white active:bg-slate-700">
                      <Banknote size={24} /> Pay
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}