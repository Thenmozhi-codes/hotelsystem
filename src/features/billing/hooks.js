import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import { generateInvoice, recordPayment } from './api';

/**
 * Local form state of ONE billing screen. It starts from the order's saved values;
 * mount the screen with key={order.id} so a different order gets fresh values.
 * (Component-scoped form state, so it is not a zustand store.)
 */
export function useBillingForm(order) {
  const [invoiceType, setInvoiceType] = useState(order.invoice_type || 'non_gst');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [discountType, setDiscountType] = useState(order.discount_type || null);
  const [discountValue, setDiscountValue] = useState(parseFloat(order.discount_value) || 0);
  const [editingPrice, setEditingPrice] = useState(null); // { itemId, currentPrice }
  const [priceInput, setPriceInput] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  return {
    invoiceType, setInvoiceType,
    paymentMode, setPaymentMode,
    discountType, setDiscountType,
    discountValue, setDiscountValue,
    editingPrice, priceInput, setPriceInput, confirmDeleteId, setConfirmDeleteId,
    startPriceEdit: (itemId, unitPrice) => {
      setEditingPrice({ itemId, currentPrice: parseFloat(unitPrice) });
      setPriceInput(String(unitPrice));
    },
    cancelPriceEdit: () => {
      setEditingPrice(null);
      setPriceInput('');
    },
  };
}

/**
 * Generate the invoice, then pay it in full and close the order.
 * The payment amount is the invoice's grand_total as the SERVER calculated it,
 * so it always matches what was billed (a client-side total could be off by tax or rounding).
 */
export function useCompleteBilling() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, invoiceType, discountType, discountValue, paymentMode, payments }) => {
      const invoice = await generateInvoice({ orderId, invoiceType, discountType, discountValue });
      if (!invoice) return { closedWithoutInvoice: true }; // every item was cancelled
      // Split payment sends two parts; the last one takes the rest of the SERVER total.
      let left = parseFloat(invoice.grand_total);
      for (const part of payments ?? [{ mode: paymentMode }]) {
        const amount = Math.round(Math.min(part.amount ?? left, left) * 100) / 100;
        if (amount <= 0) continue;
        await recordPayment({ invoiceId: invoice.id, paymentMode: part.mode, amount });
        left -= amount;
      }
      return { closedWithoutInvoice: false };
    },
    onSuccess: ({ closedWithoutInvoice }) =>
      toast.success(closedWithoutInvoice ? 'All items were cancelled, order closed with no bill' : 'Invoice generated and table closed!'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error generating invoice')),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.orders.all });
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
      queryClient.invalidateQueries({ queryKey: qk.billing.all });
    },
  });
}
