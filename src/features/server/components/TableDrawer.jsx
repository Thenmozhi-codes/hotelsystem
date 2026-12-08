import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRightLeft, BellRing, CalendarClock, Clock, Lock, Merge, Plus, ReceiptText, Users, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useMergeTables, useTransferTable } from '../../tables/hooks';
import { reservedTime, STATUS } from '../tableStatus';
import Elapsed from './Elapsed';

const ITEM_LABEL = { ordered: 'Waiting', preparing: 'Cooking', ready: 'Ready to serve', served: 'Served', cancelled: 'Cancelled' };
const ITEM_TONE = { preparing: 'text-amber-600', ready: 'text-violet-700', ordered: 'text-slate-500', served: 'text-slate-400', cancelled: 'text-slate-400' };
const PENDING = ['ordered', 'preparing'];

const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** Table numbers as big tap targets, grouped by zone. */
function TablePicker({ rows, multiple, picked, onPick, emptyText }) {
  if (rows.length === 0) return <p className="py-10 text-center text-sm text-slate-400">{emptyText}</p>;
  const zones = [...new Set(rows.map((r) => r.table.floor || 'Other'))];
  const toggle = (id) => onPick(multiple ? (picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]) : [id]);
  return (
    <div className="space-y-4">
      {zones.map((zone) => (
        <div key={zone}>
          <p className="mb-2 text-sm font-bold text-slate-500">{zone}</p>
          <div className="grid grid-cols-4 gap-2">
            {rows.filter((r) => (r.table.floor || 'Other') === zone).map((r) => {
              const on = picked.includes(r.table.id);
              return (
                <button
                  key={r.table.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(r.table.id)}
                  className={`flex h-12 cursor-pointer items-center justify-center rounded-xl border text-sm font-bold transition-colors active:scale-95 ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'}`}
                >
                  {r.table.table_no}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Side panel for one tapped table: the order at a glance and every table action,
 * so the server never leaves the floor. Docked beside the grid on wide screens,
 * a sheet over it on small ones.
 */
export default function TableDrawer({ row, rows, userId, onClose, onAddItems }) {
  const { table, order, key } = row;
  const s = STATUS[key];
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const transfer = useTransferTable();
  const merge = useMergeTables();
  const [panel, setPanel] = useState(null); // null | 'transfer' | 'merge'
  const [picked, setPicked] = useState([]);

  const locked = table.is_locked && table.lock_holder_id !== userId;
  const items = order?.items ?? [];
  const live = items.filter((i) => i.status !== 'cancelled');
  const totalQty = live.reduce((sum, i) => sum + i.quantity, 0);
  const pendingQty = live.filter((i) => PENDING.includes(i.status)).reduce((sum, i) => sum + i.quantity, 0);
  const readyQty = live.filter((i) => i.status === 'ready').reduce((sum, i) => sum + i.quantity, 0);
  const amount = Number(order?.grand_total || order?.total_amount || order?.subtotal || 0);

  const canTransfer = !!order && key !== 'reserved' && !!hasPermission('tables.transfer');
  const canMerge = !!order && !!hasPermission('tables.merge') && rows.some((r) => r.table.id !== table.id && r.order);
  const canBill = !!order && ['admin', 'cashier'].includes(user?.roleName);

  const freeRows = rows.filter((r) => r.key === 'free' && r.table.is_active);
  const mergeRows = rows.filter((r) => r.table.id !== table.id && r.order);
  const busy = transfer.isPending || merge.isPending;

  const openPanel = (name) => { setPicked([]); setPanel(name); };
  const closePanel = () => { setPicked([]); setPanel(null); };
  const doTransfer = () => transfer.mutate({ fromId: table.id, toId: picked[0] }, { onSuccess: onClose });
  const doMerge = () => merge.mutate({ targetId: table.id, sourceIds: picked }, { onSuccess: onClose });

  const secondary = 'flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 transition-colors hover:border-slate-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <>
      <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={onClose} />
      <motion.aside
        initial={{ x: 32, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        aria-label={`Table ${table.table_no}`}
        className="fixed inset-y-0 right-0 z-40 flex w-[min(26rem,94vw)] flex-col bg-white shadow-2xl lg:static lg:z-auto lg:w-[23rem] lg:shrink-0 lg:border-l lg:border-slate-200 lg:shadow-none"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold leading-tight text-slate-900">Table {table.table_no}</h2>
            <p className="mt-0.5 flex items-center gap-3 text-sm text-slate-500">
              <span>{table.floor}</span>
              <span className="flex items-center gap-1"><Users size={13} />{table.capacity} seats</span>
            </p>
            <p className="mt-2 flex items-center gap-3 text-sm font-semibold">
              <span className={`flex items-center gap-1.5 ${s.text}`}><span className={`h-2 w-2 rounded-full ${s.dot}`} />{s.label}</span>
              {order?.created_at && <span className="flex items-center gap-1 font-bold"><Clock size={13} className="text-slate-400" /><Elapsed since={order.created_at} /></span>}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {locked && (
            <p className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              <Lock size={14} /> {table.locked_by_name} is working on this table
            </p>
          )}

          {panel === 'transfer' && (
            <div>
              <h3 className="mb-3 text-base font-extrabold text-slate-900">Move this order to a free table</h3>
              <TablePicker rows={freeRows} picked={picked} onPick={setPicked} emptyText="No free tables right now." />
            </div>
          )}

          {panel === 'merge' && (
            <div>
              <h3 className="mb-1 text-base font-extrabold text-slate-900">Merge into Table {table.table_no}</h3>
              <p className="mb-3 text-sm text-slate-500">Their items move here and their tables become free.</p>
              <TablePicker rows={mergeRows} multiple picked={picked} onPick={setPicked} emptyText="No other running tables." />
            </div>
          )}

          {panel === null && (
            <>
              {key === 'ready' && readyQty > 0 && (
                <p className="mb-4 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-sm font-semibold text-violet-800">
                  <BellRing size={15} /> {readyQty} {readyQty === 1 ? 'item is' : 'items are'} ready to serve
                </p>
              )}

              {key === 'reserved' && (
                <p className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700">
                  <CalendarClock size={16} className="text-slate-400" />
                  Reserved{reservedTime(table) ? ` for ${reservedTime(table)}` : ''}
                </p>
              )}

              {order && (
                <>
                  <p className="mb-1 text-sm text-slate-500">
                    {order.order_number}{order.waiter_name ? `, served by ${order.waiter_name}` : ''}
                  </p>
                  <ul className="divide-y divide-slate-100">
                    {items.length === 0 && <li className="py-8 text-center text-sm text-slate-400">No items yet.</li>}
                    {items.map((i) => (
                      <li key={i.id} className="flex items-start gap-3 py-2.5">
                        <span className="w-7 shrink-0 text-sm font-bold tabular-nums text-slate-900">{i.quantity}×</span>
                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-sm font-semibold ${i.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{i.item_name}</p>
                          {i.special_instructions && <p className="truncate text-xs italic text-slate-500">{i.special_instructions}</p>}
                          <p className={`text-xs font-semibold ${ITEM_TONE[i.status] ?? 'text-slate-500'}`}>{ITEM_LABEL[i.status] ?? i.status}</p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-slate-700">{money(i.total_price)}</span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                    <div><dt className="text-xs text-slate-500">Items</dt><dd className="text-lg font-extrabold tabular-nums text-slate-900">{totalQty}</dd></div>
                    <div><dt className="text-xs text-slate-500">Pending</dt><dd className="text-lg font-extrabold tabular-nums text-slate-900">{pendingQty}</dd></div>
                    <div><dt className="text-xs text-slate-500">Total</dt><dd className="text-lg font-extrabold tabular-nums text-slate-900">{money(amount)}</dd></div>
                  </dl>
                </>
              )}
            </>
          )}
        </div>

        <footer className="space-y-2 border-t border-slate-100 p-4">
          {panel === null ? (
            <>
              <button
                type="button"
                disabled={locked}
                onClick={() => onAddItems(table)}
                className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 text-base font-extrabold text-white transition-colors hover:bg-orange-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={20} /> {key === 'reserved' ? 'Seat guests and add items' : 'Add items'}
              </button>
              {(canBill || canTransfer || canMerge) && (
                <div className="flex gap-2">
                  {canBill && (
                    <button type="button" onClick={() => navigate('/cashier')} className={`${secondary} flex-1`}><ReceiptText size={16} /> Bill</button>
                  )}
                  {canTransfer && (
                    <button type="button" disabled={locked} onClick={() => openPanel('transfer')} className={`${secondary} flex-1`}><ArrowRightLeft size={16} /> Transfer</button>
                  )}
                  {canMerge && (
                    <button type="button" disabled={locked} onClick={() => openPanel('merge')} className={`${secondary} flex-1`}><Merge size={16} /> Merge</button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={closePanel} disabled={busy} className={`${secondary} flex-1`}>Cancel</button>
              <button
                type="button"
                disabled={picked.length === 0 || busy}
                onClick={panel === 'transfer' ? doTransfer : doMerge}
                className="flex h-12 flex-[2] cursor-pointer items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold text-white transition-colors hover:bg-orange-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy
                  ? 'Working…'
                  : panel === 'transfer'
                    ? `Move to ${rows.find((r) => r.table.id === picked[0])?.table.table_no ?? 'table'}`
                    : `Merge ${picked.length || ''} ${picked.length === 1 ? 'table' : 'tables'}`}
              </button>
            </div>
          )}
        </footer>
      </motion.aside>
    </>
  );
}
