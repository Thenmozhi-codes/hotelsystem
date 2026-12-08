import { useRef } from 'react';
import { ArrowLeft, Lock, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import ConfirmDeleteModal from '../../orders/components/ConfirmDeleteModal';
import PriceEditModal from '../../orders/components/PriceEditModal';
import { useDeleteOrderItem, useUpdateItemPrice } from '../../orders/hooks';
import { useBillingForm, useCompleteBilling } from '../hooks';
import { computeTotals, hasLiveItems, isLockedByOther } from '../utils';
import BillingItems from './BillingItems';
import { DiscountCard, InvoiceTypeCard, PaymentModeCard } from './BillingOptions';
import TotalsCard from './TotalsCard';

/**
 * Bill one order. Mount with key={order.id}. `table` is the live table row (for lock state),
 * `onDone` runs after the invoice is created, `onBack` when leaving without billing.
 */
export default function BillingWorkspace({ order, table, userId, onBack, onDone }) {
  const form = useBillingForm(order);
  const complete = useCompleteBilling();
  const inFlight = useRef(false); // isPending lags a tick behind, so a fast double tap needs a synchronous guard
  const updatePrice = useUpdateItemPrice(order.id);
  const deleteItem = useDeleteOrderItem(order.id);

  const items = order.items ?? [];
  const totals = computeTotals(order, form.discountType, form.discountValue, form.invoiceType);
  // A discount that wipes out the bill would create an invoice the server then refuses to take payment for (it needs > 0).
  const overDiscounted = hasLiveItems(order) && totals.grandTotal <= 0;
  const locked = isLockedByOther(table, userId);

  const handleComplete = () => {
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
        onSuccess: onDone,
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
    <div className="h-full flex flex-col bg-slate-100 overflow-hidden">
      <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-primary bg-slate-100 px-4 py-2 rounded-xl font-medium">
              <ArrowLeft size={20} /> Back
            </button>
          )}
          {table && (
            <span className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm">Table {table.table_no}</span>
          )}
        </div>
        <div className="text-right">
          <h2 className="font-bold text-slate-800">{order.order_number}</h2>
          <p className="text-xs text-slate-500">{order.order_type} • {order.status}{order.waiter_name ? ` • Server: ${order.waiter_name}` : ''}</p>
        </div>
      </div>

      {locked && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 shrink-0">
          <Lock size={20} className="text-red-500" />
          <p className="text-sm font-bold text-red-700">
            Table locked by {table.locked_by_name || 'a waiter'} — billing blocked
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <BillingItems items={items} locked={locked} onEditPrice={form.startPriceEdit} onDelete={form.setConfirmDeleteId} />
          <InvoiceTypeCard value={form.invoiceType} onChange={form.setInvoiceType} />
          <DiscountCard
            type={form.discountType}
            value={form.discountValue}
            onTypeChange={form.setDiscountType}
            onValueChange={form.setDiscountValue}
            disabled={locked}
          />
          <PaymentModeCard value={form.paymentMode} onChange={form.setPaymentMode} disabled={locked} />
          <TotalsCard totals={totals} />
          {overDiscounted && (
            <p className="mb-3 text-sm font-medium text-red-600">The discount covers the whole bill. Reduce it to take a payment.</p>
          )}

          <button
            onClick={handleComplete}
            disabled={locked || overDiscounted || complete.isPending}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all
              ${locked || overDiscounted || complete.isPending ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'}`}
          >
            <Receipt size={24} /> {complete.isPending ? 'Generating...' : 'Generate Invoice & Complete'}
          </button>
        </div>
      </div>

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
