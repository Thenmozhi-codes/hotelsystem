import { tokenOf } from '../../shared/lib/takeawayToken';
export const ITEMS_PER_PAGE = 10;

/** Case-insensitive match on invoice number, order number or cashier name. */
export function filterInvoices(invoices, search) {
  const q = search.toLowerCase().trim();
  if (!q) return invoices;
  return invoices.filter(
    (inv) =>
      (inv.invoice_number || '').toLowerCase().includes(q) ||
      (inv.order_number || '').toLowerCase().includes(q) ||
      (inv.generated_by_name || '').toLowerCase().includes(q) ||
      (tokenOf(inv) || '').toLowerCase() === q
  );
}

/** Page numbers are clamped, so a list that shrinks while open (live updates) never shows an empty page. */
export function paginate(items, requestedPage, pageSize = ITEMS_PER_PAGE) {
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const page = Math.min(Math.max(requestedPage, 1), Math.max(totalPages, 1));
  const start = (page - 1) * pageSize;
  return { page, totalItems, totalPages, start, rows: items.slice(start, start + pageSize) };
}

/** [{type:'page', page} | {type:'gap', key}]: first, last and the neighbours of the current page, with "…" around them. */
export function pageButtons(current, total) {
  const out = [];
  for (let page = 1; page <= total; page += 1) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) out.push({ type: 'page', page });
    else if (page === current - 2 || page === current + 2) out.push({ type: 'gap', key: page });
  }
  return out;
}

/**
 * 'paid' | 'partial' | 'pending' | 'unknown'.
 * The list endpoint returns `paid_amount`; without it we cannot tell, so we say 'unknown'
 * instead of wrongly calling everything pending.
 */
export function paymentStatus(invoice) {
  if (invoice.paid_amount == null) return 'unknown';
  const paid = parseFloat(invoice.paid_amount) || 0;
  const total = parseFloat(invoice.grand_total) || 0;
  if (paid <= 0) return 'pending';
  return paid + 0.01 >= total ? 'paid' : 'partial';
}
