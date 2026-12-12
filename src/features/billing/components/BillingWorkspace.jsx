import { useRef, useState } from 'react';
import { toast } from 'sonner';
import PaidScreen from './PaidScreen';
import PaymentModal from './PaymentModal';
import ConfirmDeleteModal from '../../orders/components/ConfirmDeleteModal';
import { useDeleteOrderItem } from '../../orders/hooks';
import { useBillingForm, useCompleteBilling } from '../hooks';
import { INVOICE_TYPES, computeTotals, hasLiveItems, isLockedByOther } from '../utils';
import InvoicePreview from './InvoicePreview';
import MergeOrdersModal from './MergeOrdersModal';
import SplitBillModal from './SplitBillModal';
import EditOrderItemModal from './EditOrderItemModal';

/**
 * Bill one order. Mount with key={order.id}. `table` is the live table row (for lock state),
 * `onDone` runs after the invoice is created, `onBack` when leaving without billing,
 * `onSwitch(orderId)` after a split, to open the new bill.
 */
export default function BillingWorkspace({ order, table, userId, onBack, onDone, onSwitch }) {
  const form = useBillingForm(order);
  const [showPreview, setShowPreview] = useState(false);
  const [paid, setPaid] = useState(null); // { received } once the payment went through
  const [dialog, setDialog] = useState(null); // 'merge' | 'split' while that dialog is open
  const complete = useCompleteBilling();
  const inFlight = useRef(false); // isPending lags a tick behind, so a fast double tap needs a synchronous guard
  const deleteItem = useDeleteOrderItem(order.id);
  const [itemDrafts, setItemDrafts] = useState({});
  const [editingItem, setEditingItem] = useState(null);

  const items = order.items ?? [];
  const displayItems = items.map((item) => itemDrafts[item.id] ?? item);
  const displayOrder = { ...order, items: displayItems };
  const hasLocalEdits = Object.keys(itemDrafts).length > 0;
  const cooking = displayItems.filter((i) => ['ordered', 'preparing'].includes(i.status)).length;
  const totals = computeTotals(displayOrder, form.discountType, form.discountValue, form.invoiceType);
  // A discount that wipes out the bill would create an invoice the server then refuses to take payment for (it needs > 0).
  const overDiscounted = hasLiveItems(displayOrder) && totals.grandTotal <= 0;
  const locked = isLockedByOther(table, userId);
  const canMerge = !!order.table_id && order.order_type !== 'takeaway';
  const canSplit = displayItems.filter((i) => i.status !== 'cancelled').reduce((n, i) => n + Number(i.quantity), 0) > 1;

  const handleComplete = (received = totals.grandTotal, payments) => {
    if (inFlight.current) return;
    if (locked) {
      toast.error(`Table locked by ${table.locked_by_name || 'a waiter'}`);
      return;
    }
    if (hasLocalEdits) {
      toast.error('Discard frontend-only item edits before billing. Backend save support is required to bill these changes.');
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
    : hasLocalEdits ? 'Discard unsaved edits to bill' : overDiscounted ? 'Discount covers the whole bill' : null;

  return (
    <div className="h-full min-h-0 overflow-hidden">
      <PaymentModal
        total={totals.grandTotal} items={displayItems} totals={totals} mode={form.paymentMode} onMode={form.setPaymentMode}
        pending={complete.isPending} title={order.table_no ?? table?.table_no ?? 'Takeaway'} orderNo={order.order_number} waiter={order.waiter_name}
        onConfirm={handleComplete} onClose={onBack} blocked={blocked} locked={locked}
        onEditItem={setEditingItem} onDeleteItem={form.setConfirmDeleteId}
        discountType={form.discountType} discountValue={form.discountValue}
        onDiscount={(type, value) => { form.setDiscountType(type); form.setDiscountValue(value); }}
        onPreview={() => setShowPreview(true)}
        extras={<>
          {INVOICE_TYPES.map((t) => (
            <button key={t.value} type="button" aria-pressed={form.invoiceType === t.value} onClick={() => form.setInvoiceType(t.value)} className={tool}>{t.label}</button>
          ))}
          {canMerge && <button type="button" disabled={locked || hasLocalEdits} onClick={() => setDialog('merge')} className={tool}>Merge</button>}
          {canSplit && <button type="button" disabled={locked || hasLocalEdits} onClick={() => setDialog('split')} className={tool}>Split Bill</button>}
          {hasLocalEdits && <button type="button" onClick={() => setItemDrafts({})} className={tool}>Discard edits</button>}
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
      {paid && <PaidScreen total={totals.grandTotal} received={paid.received} title={order.table_no ?? order.order_number} onDone={onDone} />}

      {showPreview && (
        <InvoicePreview order={displayOrder} table={table} totals={totals} invoiceType={form.invoiceType} paymentMode={form.paymentMode} onClose={() => setShowPreview(false)} />
      )}
      <EditOrderItemModal
        item={editingItem}
        onCancel={() => setEditingItem(null)}
        onSave={(updatedItem) => {
          setItemDrafts((current) => ({ ...current, [updatedItem.id]: updatedItem }));
          setEditingItem(null);
          toast.success('Item updated in this screen. Backend persistence is not available yet.');
        }}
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
