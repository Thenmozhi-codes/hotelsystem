import { useRef, useState } from 'react';
import { ArrowLeft, Eye, Lock, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { useNow } from '../../../shared/hooks/useNow';
import CashHelper from './CashHelper';
import ConfirmDeleteModal from '../../orders/components/ConfirmDeleteModal';
import PriceEditModal from '../../orders/components/PriceEditModal';
import { useDeleteOrderItem, useUpdateItemPrice } from '../../orders/hooks';
import { useBillingForm, useCompleteBilling } from '../hooks';
import { computeTotals, hasLiveItems, isLockedByOther } from '../utils';
import BillingItems from './BillingItems';
import { DiscountCard, InvoiceTypeCard, PaymentModeCard } from './BillingOptions';
import TotalsCard from './TotalsCard';
import InvoicePreview from './InvoicePreview';

/**
 * Bill one order. Mount with key={order.id}. `table` is the live table row (for lock state),
 * `onDone` runs after the invoice is created, `onBack` when leaving without billing.
 */
export default function BillingWorkspace({ order, table, userId, onBack, onDone }) {
  const form = useBillingForm(order);
  const [showPreview, setShowPreview] = useState(false);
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
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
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
          <p className="text-sm text-slate-500">{order.order_type === 'takeaway' ? 'Takeaway' : 'Dine-in'}{order.created_at ? `, ${Math.max(0, Math.floor((now - new Date(order.created_at).getTime()) / 60000))} min` : ''}{order.waiter_name ? `, ${order.waiter_name}` : ''}</p>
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

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="mx-auto max-w-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <BillingItems items={items} locked={locked} onEditPrice={form.startPriceEdit} onDelete={form.setConfirmDeleteId} />
            <TotalsCard totals={totals} />
          </div>
        </div>

        <aside className="flex max-h-[60%] min-h-0 shrink-0 flex-col border-t border-slate-200 bg-white lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
          <div className="shrink-0 border-b border-slate-100 px-4 py-2">
            <p className="text-sm text-slate-500">To collect</p>
            <p className="text-4xl font-extrabold tabular-nums text-slate-900">₹{totals.grandTotal.toFixed(2)}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
            {cooking > 0 && <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">{cooking} {cooking === 1 ? 'item is' : 'items are'} not ready yet</p>}
            <InvoiceTypeCard value={form.invoiceType} onChange={form.setInvoiceType} />
            <PaymentModeCard value={form.paymentMode} onChange={form.setPaymentMode} disabled={locked} />
            {form.paymentMode === 'cash' && <CashHelper total={totals.grandTotal} />}
            <DiscountCard type={form.discountType} value={form.discountValue} onTypeChange={form.setDiscountType} onValueChange={form.setDiscountValue} disabled={locked} />
            {overDiscounted && <p className="text-sm font-medium text-red-600">The discount covers the whole bill. Reduce it to take a payment.</p>}
          </div>
          <div className="flex shrink-0 gap-2 border-t border-slate-100 p-3">
            <button type="button" onClick={() => setShowPreview(true)} aria-label="Preview invoice" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700">
              <Eye size={22} />
            </button>
            <button
              onClick={handleComplete}
              disabled={locked || overDiscounted || complete.isPending}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 text-lg font-extrabold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Receipt size={22} /> {complete.isPending ? 'Generating…' : `Collect ₹${totals.grandTotal}`}
            </button>
          </div>
        </aside>
      </div>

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
