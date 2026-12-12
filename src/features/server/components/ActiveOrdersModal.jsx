import { tokenOf } from '../../../shared/lib/takeawayToken';
import { useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Clock, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import { useNow } from '../../../shared/hooks/useNow';
import { formatClock } from '../tableStatus';

const TABS = [['all', 'All'], ['dine_in', 'Dine-In'], ['takeaway', 'Takeaway']];

/** Every running order in one list; tap a row to jump straight into it. */
export default function ActiveOrdersModal({ orders, tables, onOpen, onClose }) {
  const [tab, setTab] = useState('all');
  const now = useNow(1000);
  const tableNo = useMemo(() => Object.fromEntries(tables.map((t) => [t.id, t.table_no])), [tables]);
  const rows = useMemo(
    () => orders
      .filter((o) => tab === 'all' || o.order_type === tab)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    [orders, tab]
  );

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 flex max-h-[80vh] w-[min(40rem,94vw)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-rise">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <Dialog.Title className="text-xl font-extrabold text-slate-900">Open Orders <span className="text-slate-400">({orders.length})</span></Dialog.Title>
            <Dialog.Close className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={20} /></Dialog.Close>
          </div>

          <div className="flex gap-2 px-5 pt-3">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-bold ${tab === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{label}</button>
            ))}
          </div>

          <ul className="flex-1 space-y-2 overflow-y-auto p-5">
            {rows.length === 0 && <li className="py-12 text-center text-slate-400">No open orders.</li>}
            {rows.map((o) => {
              const takeaway = o.order_type === 'takeaway';
              const amount = Number(o.grand_total || o.total_amount || o.subtotal || 0);
              const Icon = takeaway ? ShoppingBag : UtensilsCrossed;
              return (
                <li key={o.id}>
                  <button type="button" onClick={() => onOpen(o)} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-orange-300 hover:bg-orange-50/50">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${takeaway ? 'bg-emerald-600' : 'bg-orange-500'}`}><Icon size={22} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-extrabold text-slate-900">{takeaway ? `Takeaway ${tokenOf(o) ?? `#${o.order_number}`}` : `Table ${tableNo[o.table_id] ?? '?'}`}</span>
                      <span className="block text-xs font-semibold capitalize text-slate-500">{o.status} · {o.items?.length ?? 0} {(o.items?.length ?? 0) === 1 ? "item" : "items"}</span>
                    </span>
                    <span className="text-right">
                      <span className="block font-extrabold text-slate-900">{amount ? `₹${amount.toLocaleString('en-IN')}` : '—'}</span>
                      {o.created_at && <span className="flex items-center justify-end gap-1 text-xs font-bold tabular-nums text-slate-600"><Clock size={12} />{formatClock(now - new Date(o.created_at).getTime())}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
