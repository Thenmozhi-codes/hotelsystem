import { useRef, useState } from 'react';
import { ArrowLeft, Combine, Eye, Lock, Receipt, Split } from 'lucide-react';
import { toast } from 'sonner';
import { useNow } from '../../../shared/hooks/useNow';
import PaidScreen from './PaidScreen';
import PaymentModal from './PaymentModal';
import ConfirmDeleteModal from '../../orders/components/ConfirmDeleteModal';
import PriceEditModal from '../../orders/components/PriceEditModal';
import { useDeleteOrderItem, useUpdateItemPrice } from '../../orders/hooks';
import { useBillingForm, useCompleteBilling } from '../hooks';
import { computeTotals, hasLiveItems, isLockedByOther } from '../utils';
import BillingItems from './BillingItems';
import { DiscountCard, InvoiceTypeCard } from './BillingOptions';
import TotalsCard from './TotalsCard';
import InvoicePreview from './InvoicePreview';
import MergeOrdersModal from './MergeOrdersModal';
import SplitBillModal from './SplitBillModal';

/**
 * Bill one order. Mount with key={order.id}. `table` is the live table row (for lock state),
 * `onDone` runs after the invoice is created, `onBack` when leaving without billing,
 * `onSwitch(orderId)` after a split, to open the new bill.
 */
export default function BillingWorkspace({ order, table, userId, onBack, onDone, onSwitch }) {
  const form = useBillingForm(order);
  const [showPreview, setShowPreview] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [paid, setPaid] = useState(null); // { received } once the payment went through
  const [dialog, setDialog] = useState(null); // 'merge' | 'split' while that dialog is open
  const complete = useCompleteBilling();
  const inFlight = useRef(false); // isPending lags a tick behind, so a fast double tap needs a synchronous guard
  const updatePrice = useUpdateItemPrice(order.id);
  const deleteItem = useDeleteOrderItem(order.id);

  const items = order.items ?? [];
  const now = useNow(30_000);
  const cooking = items.filter((i) => ['ordered', 'preparing'].includes(i.status)).length;
  const totals = computeTotals(order, form.discountType, form.discountValue, form.invoiceType);
  // A discount that wipes out the bill would create an invoice the server then refuses to take payment for (it needs > 0).
  const overDiscounted = hasLiveItems(order) && totals.grandTotal <= 0;
  const locked = isLockedByOther(table, userId);
  const canMerge = !!order.table_id && order.order_type !== 'takeaway';
  const canSplit = items.filter((i) => i.status !== 'cancelled').length > 1;

  const handleComplete = (received = totals.grandTotal) => {
    if (inFlight.current) return;
    if (locked) {
      toast.error(`Table locked by ${table.locked_by_name || 'a waiter'}`);
      return;
    }
    if (overDiscounted) return;
    complete.mutate(
      {
        orderId: order.id,
        invoiceType: form.invoiceType,
        discountType: form.discountType,
        discountValue: form.discountValue,
        paymentMode: form.paymentMode,
      },
      {
        onSuccess: () => { setPayOpen(false); setPaid({ received }); },
        onSettled: () => { inFlight.current = false; },
      }
    );
    inFlight.current = true;
  };

  const confirmPrice = () => {
    if (!form.editingPrice || !form.priceInput) return;
    updatePrice.mutate(
      { itemId: form.editingPrice.itemId, newPrice: parseFloat(form.priceInput) },
      { onSuccess: form.cancelPriceEdit }
    );
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {onBack && (
            <button type="button" onClick={onBack} className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-95">
              <ArrowLeft size={20} /> Back
            </button>
          )}
          {table && (
            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-900">Table {table.table_no}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {canMerge && (
            <button type="button" disabled={locked} onClick={() => setDialog('merge')} className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50">
              <Combine size={18} /> Merge
            </button>
          )}
          {canSplit && (
            <button type="button" disabled={locked} onClick={() => setDialog('split')} className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50">
              <Split size={18} /> Split
            </button>
          )}
        <div className="text-right">
          <h2 className="font-semibold tabular-nums text-slate-900">{order.order_number}</h2>
          <p className="text-[13px] text-slate-500">{order.order_type === 'takeaway' ? 'Takeaway' : 'Dine-in'}{order.created_at ? `, ${Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000))} min` : ''}{order.waiter_name ? `, ${order.waiter_name}` : ''}</p>
        </div>
        </div>
      </div>

      {locked && (
        <div className="mx-4 mt-4 flex shrink-0 items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 p-3">
          <Lock size={20} className="text-danger" />
          <p className="text-sm font-semibold text-danger">
            Table locked by {table.locked_by_name || 'a waiter'} — billing blocked
          </p>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="mx-auto max-w-xl rounded-lg border border-slate-200 bg-white px-5 py-3">
            <BillingItems items={items} locked={locked} onEditPrice={form.startPriceEdit} onDelete={form.setConfirmDeleteId} />
            <TotalsCard totals={totals} />
          </div>
        </div>

        <aside className="flex max-h-[60%] min-h-0 shrink-0 flex-col border-t border-slate-200 bg-white lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
          <div className="shrink-0 border-b border-slate-100 px-4 py-2">
            <p className="text-[13px] text-slate-500">To collect</p>
            <p className="text-[40px] font-semibold leading-tight tabular-nums text-slate-900">₹{totals.grandTotal.toFixed(2)}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
            {cooking > 0 && <p className="mb-2 rounded-lg bg-st-occupied-soft px-3 py-2 text-sm font-semibold text-st-occupied">{cooking} {cooking === 1 ? 'item is' : 'items are'} not ready yet</p>}
            <InvoiceTypeCard value={form.invoiceType} onChange={form.setInvoiceType} />
            <DiscountCard type={form.discountType} value={form.discountValue} onTypeChange={form.setDiscountType} onValueChange={form.setDiscountValue} disabled={locked} />
            {overDiscounted && <p className="text-sm font-medium text-danger">The discount covers the whole bill. Reduce it to take a payment.</p>}
          </div>
          <div className="flex shrink-0 gap-2 border-t border-slate-100 p-3">
            <button type="button" onClick={() => setShowPreview(true)} aria-label="Preview invoice" className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50">
              <Eye size={22} />
            </button>
            <button
              onClick={() => { if (locked) toast.error(`Table locked by ${table.locked_by_name || 'a waiter'}`); else if (!overDiscounted) setPayOpen(true); }}
              disabled={locked || overDiscounted || complete.isPending}
              className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent text-lg font-semibold tabular-nums text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:active:scale-100"
            >
              <Receipt size={22} /> Pay ₹{totals.grandTotal}
            </button>
          </div>
        </aside>
      </div>

      {payOpen && (
        <PaymentModal total={totals.grandTotal} items={items} totals={totals} mode={form.paymentMode} onMode={form.setPaymentMode} pending={complete.isPending} title={order.table_no ?? order.order_number} onConfirm={handleComplete} onClose={() => setPayOpen(false)} />
      )}
      {dialog === 'merge' && <MergeOrdersModal order={order} userId={userId} onClose={() => setDialog(null)} onMerged={() => setDialog(null)} />}
      {dialog === 'split' && (
        <SplitBillModal
          order={order}
          onClose={() => setDialog(null)}
          onSplit={(created) => { setDialog(null); if (created?.id) onSwitch?.(created.id); }}
        />
      )}
      {paid && <PaidScreen total={totals.grandTotal} received={paid.received} title={order.table_no ?? order.order_number} onDone={onDone} />}

      {showPreview && (
        <InvoicePreview order={order} table={table} totals={totals} invoiceType={form.invoiceType} paymentMode={form.paymentMode} onClose={() => setShowPreview(false)} />
      )}
      <PriceEditModal
        editing={form.editingPrice}
        value={form.priceInput}
        onChange={form.setPriceInput}
        onCancel={form.cancelPriceEdit}
        onConfirm={confirmPrice}
        isPending={updatePrice.isPending}
      />
      <ConfirmDeleteModal
        open={!!form.confirmDeleteId}
        onCancel={() => form.setConfirmDeleteId(null)}
        onConfirm={() => deleteItem.mutate(form.confirmDeleteId, { onSuccess: () => form.setConfirmDeleteId(null) })}
        isPending={deleteItem.isPending}
      />
    </div>
  );
}
