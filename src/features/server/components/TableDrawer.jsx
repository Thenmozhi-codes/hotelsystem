import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Banknote, BellRing, ChevronDown, Lock, Plus, ReceiptText } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNow } from '../../../shared/hooks/useNow';
import FullPage from '../../../shared/ui/FullPage';
import { qk } from '../../../shared/lib/queryKeys';
import { useOrder } from '../../orders/hooks';
import { useActiveKots, useUpdateItemStatus } from '../../kitchen/hooks';
import { formatClock, STATUS } from '../tableStatus';

const GROUPS = [
  ['ready', 'Ready to serve', 'bg-purple-100 text-purple-700'],
  ['preparing', 'Cooking', 'bg-amber-100 text-amber-700'],
  ['ordered', 'Waiting', 'bg-slate-100 text-slate-600'],
  ['served', 'Served', 'bg-blue-100 text-blue-700'],
  ['cancelled', 'Cancelled', 'bg-slate-100 text-slate-400'],
];
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function Timer({ since }) {
  const now = useNow(1000);
  return <span className="font-bold tabular-nums">{formatClock(now - new Date(since).getTime())}</span>;
}

/** One tapped table, as its own full page: what was ordered, what is ready, and the big Add items / Payment buttons. */
export default function TableDrawer({ row, userId, onClose, onAddItems, onPay }) {
  const { table, order: summary, key } = row;
  const s = STATUS[key];
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const orderQ = useOrder(summary?.id);
  const kots = useActiveKots().data ?? [];
  const update = useUpdateItemStatus();
  const [showServed, setShowServed] = useState(false);

  const order = orderQ.data ?? summary;
  const items = order?.items ?? [];
  const locked = table.is_locked && table.lock_holder_id !== userId;
  const amount = order?.grand_total || order?.total_amount || order?.subtotal;
  const ready = items.filter((i) => i.status === 'ready');

  // The status API wants the KOT item id, which differs from the order item id.
  const target = (item) => {
    const kotItem = kots.find((k) => k.id === item.kot_id)?.items.find((x) => x.order_item_id === item.id);
    return kotItem && { kotId: item.kot_id, itemId: kotItem.id, status: 'served' };
  };
  const serve = async (list) => {
    try {
      await Promise.all(list.map(target).filter(Boolean).map((v) => update.mutateAsync(v)));
    } catch {
      // useUpdateItemStatus already shows the error toast
    } finally {
      queryClient.invalidateQueries({ queryKey: qk.orders.all });
    }
  };
  const canServe = (list) => !locked && !update.isPending && list.some(target);

  return (
    <FullPage
      title={`Table ${table.table_no}`}
      description={[table.floor, table.capacity ? `${table.capacity} seats` : null].filter(Boolean).join(' · ')}
      size="lg"
      card={false}
      backLabel="Tables"
      onClose={onClose}
      actions={<span className={`rounded-full px-4 py-1.5 text-sm font-bold ${s.pill}`}>{s.label}</span>}
      footer={(
        <div className="flex gap-3">
          {order && onPay && (
            <button type="button" onClick={() => onPay(order)} className="flex h-[var(--tap-lg)] cursor-pointer items-center gap-2 rounded-2xl border-2 border-slate-900 px-6 text-lg font-bold text-slate-900 active:bg-slate-100"><Banknote size={22} />Payment</button>
          )}
          {order && !onPay && ['admin', 'cashier'].includes(user?.roleName) && (
            <button type="button" onClick={() => navigate('/cashier')} className="flex h-[var(--tap-lg)] cursor-pointer items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 text-lg font-bold text-slate-800 active:bg-slate-100"><ReceiptText size={20} />Bill</button>
          )}
          <button type="button" disabled={locked} onClick={() => onAddItems(table)} className="flex h-[var(--tap-lg)] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-orange-600 text-lg font-extrabold text-white active:brightness-95 disabled:cursor-not-allowed disabled:opacity-40">
            <Plus size={22} />Add items
          </button>
        </div>
      )}
    >
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">{order ? 'Bill so far' : 'No order yet'}</p>
            {order && <p className="text-4xl font-extrabold tabular-nums text-slate-900">{money(amount)}</p>}
          </div>
          {order?.created_at && (
            <p className="text-right text-sm text-slate-500">Seated for<br /><span className="text-2xl text-slate-900"><Timer since={order.created_at} /></span></p>
          )}
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        {locked && <p className="mb-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"><Lock size={14} />{table.locked_by_name} is working on this table</p>}
        {ready.length > 0 && (
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-purple-600 p-3 text-white">
            <BellRing size={18} />
            <span className="flex-1 font-bold">{ready.length} {ready.length === 1 ? 'item' : 'items'} ready</span>
            <button type="button" disabled={!canServe(ready)} onClick={() => serve(ready)} className="h-12 cursor-pointer rounded-lg bg-white px-4 font-extrabold text-purple-700 disabled:cursor-not-allowed disabled:opacity-50">Mark served</button>
          </div>
        )}
        {orderQ.isError && <p className="mb-3 text-sm text-red-600">Couldn’t load the order. <button type="button" className="font-bold underline" onClick={() => orderQ.refetch()}>Retry</button></p>}
        {!order && <p className="py-8 text-center text-lg text-slate-500">Nothing ordered on this table yet. Tap Add items to start.</p>}

        {GROUPS.map(([status, label, chip]) => {
          const list = items.filter((i) => i.status === status);
          if (!list.length) return null;
          const collapsed = status === 'served' && !showServed;
          return (
            <section key={status} className="mb-3">
              <button type="button" disabled={status !== 'served'} onClick={() => setShowServed((v) => !v)} className={`flex items-center gap-1 rounded-full px-3 py-1 text-[13px] font-bold ${chip}`}>
                {label} ({list.length}){status === 'served' && <ChevronDown size={14} className={collapsed ? '' : 'rotate-180'} />}
              </button>
              {!collapsed && list.map((i) => (
                <div key={i.id} className="flex min-h-14 items-center gap-3 border-b border-slate-100 py-2">
                  <span className="w-8 font-bold tabular-nums">{i.quantity}×</span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-base font-semibold ${status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{i.item_name}</p>
                    {i.special_instructions && <p className="text-[13px] italic text-slate-500">{i.special_instructions}</p>}
                  </div>
                  {status === 'ready'
                    ? <button type="button" disabled={!canServe([i])} onClick={() => serve([i])} className="h-12 cursor-pointer rounded-lg bg-purple-100 px-4 font-bold text-purple-700 disabled:cursor-not-allowed disabled:opacity-50">Serve</button>
                    : <span className="text-sm font-semibold tabular-nums text-slate-600">{money(i.total_price)}</span>}
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </FullPage>
  );
}
