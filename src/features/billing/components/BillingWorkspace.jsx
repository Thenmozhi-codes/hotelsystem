import { tokenOf } from '../../../shared/lib/takeawayToken';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import PaidScreen from './PaidScreen';
import PaymentModal from './PaymentModal';
import ConfirmDeleteModal from '../../orders/components/ConfirmDeleteModal';
import { useDeleteOrderItem, useUpdateItemQuantity } from '../../orders/hooks';
import { useBillingForm, useCompleteBilling } from '../hooks';
import { INVOICE_TYPES, computeTotals, hasLiveItems, isLockedByOther } from '../utils';
import InvoicePreview from './InvoicePreview';
import MergeOrdersModal from './MergeOrdersModal';
import SplitBillModal from './SplitBillModal';

/**
 * Bill one order. Mount with key={order.id}. `table` is the live table row (for lock state),
 * `onDone` runs after the invoice is created, `onBack` when leaving without billing,
 * `onSwitch(orderId)` after a split, to open the new bill.
 */
export default function BillingWorkspace({ order, table, userId, onBack, onDone, onSwitch, onAddItems }) {
  const form = useBillingForm(order);
  const [showPreview, setShowPreview] = useState(false);
  const [paid, setPaid] = useState(null); // { received } once the payment went through
  const [dialog, setDialog] = useState(null); // 'merge' | 'split' while that dialog is open
  const complete = useCompleteBilling();
  const inFlight = useRef(false); // isPending lags a tick behind, so a fast double tap needs a synchronous guard
  const deleteItem = useDeleteOrderItem(order.id);
  const updateQty = useUpdateItemQuantity(order.id);

  const items = order.items ?? [];
  const cooking = items.filter((i) => ['ordered', 'preparing'].includes(i.status)).length;
  const totals = computeTotals(order, form.discountType, form.discountValue, form.invoiceType);
  // A discount that wipes out the bill would create an invoice the server then refuses to take payment for (it needs > 0).
  const overDiscounted = hasLiveItems(order) && totals.grandTotal <= 0;
  const locked = isLockedByOther(table, userId);
  const canMerge = !!order.table_id && order.order_type !== 'takeaway';
  const canSplit = items.filter((i) => i.status !== 'cancelled').reduce((n, i) => n + Number(i.quantity), 0) > 1;

  const handleComplete = (received = totals.grandTotal, payments) => {
    if (inFlight.current) return;
    if (locked) {
      toast.error(`Table locked by ${table.locked_by_name || 'a waiter'}`);
      return;
    }
    if (updateQty.isPending || overDiscounted) return;
    complete.mutate(
      {
        orderId: order.id,
        invoiceType: form.invoiceType,
        discountType: form.discountType,
        discountValue: form.discountValue,
        paymentMode: form.paymentMode,
        payments,
      },
      {
        onSuccess: () => { setPaid({ received }); },
        onSettled: () => { inFlight.current = false; },
      }
    );
    inFlight.current = true;
  };



  const tool = 'h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white disabled:opacity-40';
  const blocked = locked
    ? `Table locked by ${table.locked_by_name || 'a waiter'}`
    : updateQty.isPending ? 'Updating quantity…' : overDiscounted ? 'Discount covers the whole bill' : null;

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <PaymentModal
        total={totals.grandTotal} items={items} totals={totals} mode={form.paymentMode} onMode={form.setPaymentMode}
        pending={complete.isPending} title={order.table_no ?? table?.table_no ?? tokenOf(order) ?? 'Takeaway'} orderNo={order.order_number} waiter={order.waiter_name}
        onConfirm={handleComplete} onClose={onBack} blocked={blocked} locked={locked}
        onQty={(item, quantity) => updateQty.mutate({ itemId: item.id, quantity })} qtyBusy={updateQty.isPending} onDeleteItem={form.setConfirmDeleteId}
        discountType={form.discountType} discountValue={form.discountValue}
        onDiscount={(type, value) => { form.setDiscountType(type); form.setDiscountValue(value); }}
        onPreview={() => setShowPreview(true)}
        extras={<>
          {onAddItems && <button type="button" disabled={locked} onClick={() => onAddItems(order)} className={tool}>+ Add items</button>}
          {INVOICE_TYPES.map((t) => (
            <button key={t.value} type="button" aria-pressed={form.invoiceType === t.value} onClick={() => form.setInvoiceType(t.value)} className={tool}>{t.label}</button>
          ))}
          {canMerge && <button type="button" disabled={locked || updateQty.isPending} onClick={() => setDialog('merge')} className={tool}>Merge</button>}
          {canSplit && <button type="button" disabled={locked || updateQty.isPending} onClick={() => setDialog('split')} className={tool}>Split Bill</button>}
          {cooking > 0 && <span className="text-sm font-bold text-red-800">{cooking} not ready yet</span>}
        </>}
      />

      {dialog === 'merge' && <MergeOrdersModal order={order} userId={userId} onClose={() => setDialog(null)} onMerged={() => setDialog(null)} />}
      {dialog === 'split' && (
        <SplitBillModal
          order={order}
          onClose={() => setDialog(null)}
          onSplit={(id) => { setDialog(null); onSwitch?.(id); }}
        />
      )}
      {paid && <PaidScreen total={totals.grandTotal} received={paid.received} title={order.table_no ?? tokenOf(order) ?? order.order_number} onDone={onDone} />}

      {showPreview && (
        <InvoicePreview order={order} table={table} totals={totals} invoiceType={form.invoiceType} paymentMode={form.paymentMode} onClose={() => setShowPreview(false)} />
      )}
      <ConfirmDeleteModal
        open={!!form.confirmDeleteId}
        onCancel={() => form.setConfirmDeleteId(null)}
        onConfirm={() => deleteItem.mutate(form.confirmDeleteId, { onSuccess: () => form.setConfirmDeleteId(null) })}
        isPending={deleteItem.isPending}
      />
    </div>
  );
}
