const isLive = (item) => item.status !== 'cancelled';

/**
 * Totals for the billing screen. Mirrors billingService.generateInvoice on the server:
 * - cancelled items are ignored
 * - tax is the items' stored tax_amount and only counts on a GST invoice (it is not reduced by the discount)
 * - the grand total is rounded to the nearest rupee
 * - a discount only applies when a discount type is chosen
 */
export function computeTotals(order, discountType, discountValue, invoiceType) {
  const live = (order?.items ?? []).filter(isLive);
  const subtotal = live.reduce((sum, i) => sum + parseFloat(i.total_price), 0);
  const tax = invoiceType === 'gst' ? live.reduce((sum, i) => sum + parseFloat(i.tax_amount || 0), 0) : 0;

  const value = Number(discountValue) || 0;
  let discount = 0;
  if (discountType === 'percentage') discount = (subtotal * value) / 100;
  else if (discountType === 'fixed') discount = value;

  const beforeRoundOff = subtotal - discount + tax;
  const grandTotal = Math.round(beforeRoundOff);
  return { subtotal, tax, discount, roundOff: grandTotal - beforeRoundOff, grandTotal };
}

export const hasLiveItems = (order) => (order?.items ?? []).some(isLive);

export const INVOICE_TYPES = [
  { value: 'non_gst', label: 'Simple Invoice' },
  { value: 'gst', label: 'Tax Invoice (GST)' },
];

// The server only accepts these three payment modes.
export const PAYMENT_MODES = ['cash', 'card', 'upi'];

/** True when a table is locked by somebody other than `userId`. */
export const isLockedByOther = (table, userId) => !!table?.is_locked && table.lock_holder_id !== userId;
