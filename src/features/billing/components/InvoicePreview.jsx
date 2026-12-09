import { format } from 'date-fns';
import { Printer, X } from 'lucide-react';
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
      <div className="flex justify-between"><span>{meta.tableNo ? 'Table' : 'Type'}</span><span className="font-bold">{meta.tableNo ? meta.tableNo : 'Takeaway'}</span></div>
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

/** "How will the bill look?" dialog, opened from the billing screen before the invoice is generated. */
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Invoice preview</h2>
            <p className="text-xs text-slate-500">Sample only. The real bill number is given when you generate it.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"><X size={22} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <ReceiptPaper
            shop={shop}
            gst={invoiceType === 'gst'}
            meta={{ invoiceNo: 'INV-XXXX', date: new Date(), tableNo: table?.table_no, server: order.waiter_name }}
            items={items}
            totals={totals}
            paymentMode={paymentMode}
            footer={s.invoice_footer}
          />
        </div>

        <div className="flex shrink-0 gap-3 border-t border-slate-200 bg-white p-4">
          <button onClick={onClose} className="h-12 flex-1 cursor-pointer rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50">Close</button>
          <button onClick={() => window.print()} className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary font-bold text-white hover:bg-primary-hover">
            <Printer size={18} /> Test print
          </button>
        </div>
      </div>
    </div>
  );
}
