import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useDragControls } from 'motion/react';
import { useQueryClient } from '@tanstack/react-query';
import { BellRing, ChevronDown, Lock, Plus, ReceiptText, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNow } from '../../../shared/hooks/useNow';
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

/** One tapped table: bottom sheet on phones, right-side dock on wide screens. */
export default function TableDrawer({ row, userId, onClose, onAddItems }) {
  const { table, order: summary, key } = row;
  const s = STATUS[key];
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const orderQ = useOrder(summary?.id);
  const kots = useActiveKots().data ?? [];
  const update = useUpdateItemStatus();
  const drag = useDragControls();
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
    <>
      <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />
      <motion.aside
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => { if (info.offset.y > 100 || info.velocity.y > 600) onClose(); }}
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.18 }}
        aria-label={`Table ${table.table_no}`}
        className="fixed inset-x-0 bottom-0 z-40 flex max-h-[88dvh] flex-col rounded-t-3xl bg-white shadow-2xl lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[24rem] lg:rounded-none lg:border-l lg:border-slate-200"
      >
        <div onPointerDown={(e) => drag.start(e)} className="flex h-8 shrink-0 cursor-grab touch-none items-center justify-center lg:hidden">
          <div className="h-1.5 w-12 rounded-full bg-slate-300" />
        </div>
        <header className="border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-3">
            <h2 className="text-4xl font-extrabold text-slate-900">{table.table_no}</h2>
            <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${s.pill}`}>{s.label}</span>
            <button type="button" onClick={onClose} aria-label="Close" className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"><X size={22} /></button>
          </div>
          <p className="mt-1 flex gap-3 text-sm text-slate-500">
            <span>{table.floor}</span><span>{table.capacity} seats</span>
            {order?.created_at && <Timer since={order.created_at} />}
          </p>
          {order && <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-900">{money(amount)}</p>}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
          {locked && <p className="mb-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"><Lock size={14} />{table.locked_by_name} is working on this table</p>}
          {ready.length > 0 && (
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-purple-600 p-3 text-white">
              <BellRing size={18} />
              <span className="flex-1 font-bold">{ready.length} {ready.length === 1 ? 'item' : 'items'} ready</span>
              <button type="button" disabled={!canServe(ready)} onClick={() => serve(ready)} className="h-12 rounded-lg bg-white px-4 font-extrabold text-purple-700 disabled:opacity-50">Mark served</button>
            </div>
          )}
          {orderQ.isError && <p className="mb-3 text-sm text-red-600">Couldn’t load the order. <button type="button" className="font-bold underline" onClick={() => orderQ.refetch()}>Retry</button></p>}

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
                      ? <button type="button" disabled={!canServe([i])} onClick={() => serve([i])} className="h-12 rounded-lg bg-purple-100 px-4 font-bold text-purple-700 disabled:opacity-50">Serve</button>
                      : <span className="text-sm font-semibold tabular-nums text-slate-600">{money(i.total_price)}</span>}
                  </div>
                ))}
              </section>
            );
          })}
        </div>

        <footer className="flex gap-2 border-t border-slate-100 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {order && ['admin', 'cashier'].includes(user?.roleName) && (
            <button type="button" onClick={() => navigate('/cashier')} className="flex h-14 items-center gap-2 rounded-xl border border-slate-200 px-5 font-bold"><ReceiptText size={18} />Bill</button>
          )}
          <button type="button" disabled={locked} onClick={() => onAddItems(table)} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-extrabold text-white disabled:opacity-40">
            <Plus size={20} />{key === 'reserved' ? 'Seat guests' : 'Add items'}
          </button>
        </footer>
      </motion.aside>
    </>
  );
}
