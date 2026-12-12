import { tokenOf } from '../../../shared/lib/takeawayToken';
import { format } from 'date-fns';
import { Printer } from 'lucide-react';
import FullPage from '../../../shared/ui/FullPage';
import { useSettings } from '../../settings/hooks';

const money = (v) => (Number(v) || 0).toFixed(2);

/**
 * The receipt itself: an 80 mm thermal-style slip. Pure display, so the billing preview
 * (and later the history reprint) can render the same paper from plain props.
 */
export function ReceiptPaper({ shop, meta, items, totals, gst, paymentMode, footer }) {
  const rule = 'my-3 border-t border-dashed border-slate-400';
  return (
    <div id="receipt-print" className="mx-auto w-[320px] bg-white px-5 py-6 font-mono text-[12px] leading-5 text-slate-800 shadow-xl ring-1 ring-slate-200">
      <div className="text-center">
        <p className="text-base font-extrabold uppercase tracking-wide">{shop.name}</p>
        {shop.address && <p className="whitespace-pre-line text-[11px] text-slate-600">{shop.address}</p>}
        {shop.phone && <p className="text-[11px] text-slate-600">Ph: {shop.phone}</p>}
        {gst && shop.gstin && <p className="text-[11px] text-slate-600">GSTIN: {shop.gstin}</p>}
        <p className="mt-2 text-sm font-bold">{gst ? 'TAX INVOICE' : 'INVOICE'}</p>
      </div>

      <div className={rule} />
      <div className="flex justify-between"><span>Bill No</span><span className="font-bold">{meta.invoiceNo}</span></div>
      <div className="flex justify-between"><span>Date</span><span>{format(meta.date, 'dd/MM/yy hh:mm a')}</span></div>
      <div className="flex justify-between"><span>{meta.tableNo ? 'Table' : 'Type'}</span><span className="font-bold">{meta.tableNo ? meta.tableNo : `Takeaway ${meta.token ?? ''}`}</span></div>
      {meta.server && <div className="flex justify-between"><span>Server</span><span>{meta.server}</span></div>}

      <div className={rule} />
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 font-bold">
        <span>Item</span><span className="text-right">Qty</span><span className="w-16 text-right">Amt</span>
      </div>
      <div className="mt-1 space-y-1">
        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto_auto] gap-x-3">
            <span className="break-words">{it.name}</span>
            <span className="text-right">{it.qty}</span>
            <span className="w-16 text-right">{money(it.amount)}</span>
          </div>
        ))}
      </div>

      <div className={rule} />
      <div className="space-y-0.5">
        <div className="flex justify-between"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
        {totals.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-{money(totals.discount)}</span></div>}
        {gst && totals.tax > 0 && (
          <>
            <div className="flex justify-between"><span>CGST</span><span>{money(totals.tax / 2)}</span></div>
            <div className="flex justify-between"><span>SGST</span><span>{money(totals.tax / 2)}</span></div>
          </>
        )}
        {totals.service > 0 && <div className="flex justify-between"><span>Service charge</span><span>{money(totals.service)}</span></div>}
        {Math.abs(totals.roundOff) >= 0.005 && <div className="flex justify-between text-slate-500"><span>Round off</span><span>{totals.roundOff > 0 ? '+' : '-'}{money(Math.abs(totals.roundOff))}</span></div>}
      </div>
      <div className="mt-2 flex items-center justify-between border-y border-slate-800 py-1.5 text-base font-extrabold">
        <span>TOTAL</span><span>{shop.currency} {money(totals.grandTotal)}</span>
      </div>
      <p className="mt-2 text-center text-[11px] uppercase text-slate-600">Paid by {paymentMode}</p>

      <div className={rule} />
      <p className="whitespace-pre-line text-center text-[11px] text-slate-600">{footer || 'Thank you! Visit again.'}</p>
    </div>
  );
}

/** "How will the bill look?" page, opened from the billing screen before the invoice is generated. */
export default function InvoicePreview({ order, table, totals, invoiceType, paymentMode, onClose }) {
  const settingsQ = useSettings();
  const s = settingsQ.data ?? {};
  const shop = {
    name: s.restaurant_name || 'Your Restaurant',
    address: s.restaurant_address || '',
    phone: s.restaurant_phone || '',
    gstin: s.restaurant_gstin || '',
    currency: s.currency_symbol || '₹',
  };
  const items = (order.items ?? [])
    .filter((i) => i.status !== 'cancelled')
    .map((i) => ({ name: i.item_name, qty: i.quantity, amount: i.total_price }));

  return (
    <FullPage
      title="Invoice preview"
      description="Sample only. The real bill number is given when you generate it."
      size="sm"
      card={false}
      onClose={onClose}
      footer={(
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="flex h-[var(--tap-lg)] cursor-pointer items-center justify-center rounded-2xl border border-slate-300 bg-white text-lg font-semibold text-slate-800 active:bg-slate-100">Close</button>
          <button type="button" onClick={() => window.print()} className="flex h-[var(--tap-lg)] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent text-lg font-semibold text-slate-900 active:brightness-95">
            <Printer size={20} /> Test print
          </button>
        </div>
      )}
    >
      <div className="rounded-2xl bg-slate-100 p-5">
        <ReceiptPaper
          shop={shop}
          gst={invoiceType === 'gst'}
          meta={{ invoiceNo: 'INV-XXXX', date: new Date(), tableNo: table?.table_no, token: tokenOf(order), server: order.waiter_name }}
          items={items}
          totals={totals}
          paymentMode={paymentMode}
          footer={s.invoice_footer}
        />
      </div>
    </FullPage>
  );
}
