import { useMemo, useState } from 'react';
import { Combine } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { STATUS, statusOf } from '../../server/tableStatus';
import { useActiveOrders, useMergeOrders } from '../../orders/hooks';
import { useTables } from '../../tables/hooks';
import { isLockedByOther } from '../utils';

const amountOf = (o) => parseFloat(o.total_amount || 0);

/**
 * Merge another table's open order into this one, so the guests pay one bill.
 * Every item of the chosen table moves here and that table becomes free.
 */
export default function MergeOrdersModal({ order, userId, onClose, onMerged }) {
  const ordersQ = useActiveOrders();
  const tablesQ = useTables();
  const merge = useMergeOrders(order.id);
  const [pickedId, setPickedId] = useState(null);

  const tableById = useMemo(() => new Map((tablesQ.data ?? []).map((t) => [t.id, t])), [tablesQ.data]);
  const candidates = useMemo(
    () => (ordersQ.data ?? []).filter((o) => o.id !== order.id && o.table_id && o.order_type !== 'takeaway'),
    [ordersQ.data, order.id]
  );
  const picked = candidates.find((o) => o.id === pickedId) ?? null;
  const combined = picked ? amountOf(order) + amountOf(picked) : 0;

  const submit = () => {
    if (!picked || merge.isPending) return;
    merge.mutate(picked.id, { onSuccess: () => onMerged?.() });
  };

  return (
    <Modal title={`Merge into ${order.table_no ?? order.order_number}`} description="Pick the table whose items should move to this bill." icon={<Combine size={20} />} size="md" onClose={onClose}>
      <div className="p-5">
        <div className="max-h-[50vh] space-y-1.5 overflow-y-auto">
          {ordersQ.isPending && <p className="py-8 text-center text-slate-400">Loading…</p>}
          {candidates.map((o) => {
            const table = tableById.get(o.table_id);
            const locked = isLockedByOther(table, userId);
            const on = o.id === pickedId;
            const s = STATUS[statusOf(table ?? {}, o)];
            return (
              <button
                key={o.id}
                type="button"
                disabled={locked}
                aria-pressed={on}
                onClick={() => setPickedId(on ? null : o.id)}
                className={`relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-lg border py-2.5 pl-4 pr-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`}
              >
                <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${on ? 'bg-accent' : 'bg-transparent'}`} />
                <span className="min-w-0">
                  <span className="block text-lg font-semibold leading-tight text-slate-900">{o.table_no}</span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
                    {locked ? `Locked by ${table.locked_by_name?.split(' ')[0] || 'a waiter'}` : s.label}
                  </span>
                </span>
                <span className="text-base font-semibold tabular-nums text-slate-900">₹{amountOf(o).toFixed(0)}</span>
              </button>
            );
          })}
          {!ordersQ.isPending && candidates.length === 0 && <p className="py-8 text-center text-slate-400">No other open tables to merge.</p>}
        </div>

        {picked && (
          <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{picked.table_no}</span> items move to{' '}
            <span className="font-semibold text-slate-900">{order.table_no}</span>, and {picked.table_no} becomes free. Combined{' '}
            <span className="font-semibold tabular-nums text-slate-900">₹{combined.toFixed(0)}</span> before tax and discount changes.
          </p>
        )}

        <div className="mt-4 flex gap-3">
          <button type="button" onClick={onClose} className="h-12 flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white text-[15px] font-semibold text-slate-700 transition-colors hover:bg-slate-50">Cancel</button>
          <button
            type="button"
            disabled={!picked || merge.isPending}
            onClick={submit}
            className="h-12 flex-1 cursor-pointer rounded-lg bg-accent text-[15px] font-semibold text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:active:scale-100"
          >
            {merge.isPending ? 'Merging…' : picked ? `Merge ${picked.table_no} here` : 'Merge'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
