import api from '../../api/axios';

/**
 * Creates the invoice (re-creates it while it is still unpaid).
 * Resolves to the invoice, or null when every item was cancelled and the server
 * simply closed the order without a bill.
 */
export const generateInvoice = async ({ orderId, invoiceType, discountType, discountValue }) => {
  const res = await api.post('/billing/generate', {
    order_id: orderId,
    invoice_type: invoiceType,
    discount_type: discountType || null,
    discount_value: discountType ? Number(discountValue) || 0 : 0,
  });
  return res.data.data ?? null;
};

/** Records a payment. When it covers the invoice total the server closes the order and frees the table. */
export const recordPayment = ({ invoiceId, paymentMode, amount }) =>
  api.post('/billing/payment', { invoice_id: invoiceId, payment_mode: paymentMode, amount });
