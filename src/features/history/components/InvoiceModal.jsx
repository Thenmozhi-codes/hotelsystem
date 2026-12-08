import { format } from 'date-fns';
import { Printer, Receipt, X } from 'lucide-react';

const money = (v) => parseFloat(v).toFixed(2);
const handlePrint = () => window.print();

/** Receipt dialog. State (which invoice, loading, error) is owned by the page. */
export default function InvoiceModal({ invoice, isLoading, isError, onRetry, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/80 shrink-0">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Receipt size={22} className="text-primary" /> Invoice Details
          </h2>
          <div className="flex items-center gap-2">
            {invoice && (
              <button onClick={handlePrint} className="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Print">
                <Printer size={18} />
              </button>
            )}
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="p-12 flex justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
          </div>
        )}

        {isError && (
          <div className="p-10 text-center text-slate-600">
            Failed to fetch invoice details.{' '}
            <button onClick={onRetry} className="text-primary font-bold underline">Retry</button>
          </div>
        )}

        {invoice && <ReceiptBody invoice={invoice} />}

        <div className="p-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50/80 shrink-0">
          <button onClick={onClose} className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg transition-colors">
            Close
          </button>
          {invoice && (
            <button onClick={handlePrint} className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors flex items-center gap-2">
              <Printer size={16} /> Print
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReceiptBody({ invoice }) {
  const settings = invoice.settings;
  return (
    <div className="p-6 overflow-y-auto flex-1 bg-white" id="invoice-print">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-extrabold text-slate-800">{settings?.restaurant_name || 'Restaurant'}</h3>
        <p className="text-sm text-slate-500">{settings?.address || 'Address'}</p>
        {settings?.phone && <p className="text-xs text-slate-400 mt-1">📞 {settings.phone}</p>}
        {settings?.gstin && <p className="text-xs text-slate-400">GST: {settings.gstin}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 mb-6 pb-4 border-b border-dashed border-slate-200">
        <div>
          <p><span className="font-semibold">Invoice:</span> {invoice.invoice_number}</p>
          <p><span className="font-semibold">Date:</span> {format(new Date(invoice.created_at), 'dd MMM yyyy, hh:mm a')}</p>
        </div>
        <div className="text-right">
          <p><span className="font-semibold">Order:</span> {invoice.order_number}</p>
          <p><span className="font-semibold">Table:</span> {invoice.table_no ? `T-${invoice.table_no}` : 'Takeaway'}</p>
        </div>
      </div>

      <div className="mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs">
              <th className="text-left pb-2 font-semibold">Item</th>
              <th className="text-center pb-2 font-semibold">Qty</th>
              <th className="text-right pb-2 font-semibold">Price</th>
              <th className="text-right pb-2 font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="text-slate-700 divide-y divide-slate-100">
            {invoice.items?.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5">{item.item_name}</td>
                <td className="py-2.5 text-center">{item.quantity}</td>
                <td className="py-2.5 text-right">₹{money(item.unit_price)}</td>
                <td className="py-2.5 text-right font-medium">₹{money(item.total_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 text-sm text-slate-600 mb-6 pt-4 border-t border-dashed border-slate-200">
        <div className="flex justify-between"><span>Subtotal</span><span>₹{money(invoice.subtotal)}</span></div>
        {parseFloat(invoice.discount_amount) > 0 && (
          <div className="flex justify-between text-danger"><span>Discount</span><span>-₹{money(invoice.discount_amount)}</span></div>
        )}
        {parseFloat(invoice.total_tax) > 0 && (
          <div className="flex justify-between"><span>Tax (GST)</span><span>₹{money(invoice.total_tax)}</span></div>
        )}
        {parseFloat(invoice.service_charge) > 0 && (
          <div className="flex justify-between"><span>Service Charge</span><span>₹{money(invoice.service_charge)}</span></div>
        )}
        {parseFloat(invoice.round_off) !== 0 && (
          <div className="flex justify-between text-xs text-slate-400"><span>Round Off</span><span>₹{money(invoice.round_off)}</span></div>
        )}
        <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-slate-200">
          <span>Grand Total</span><span className="text-primary">₹{money(invoice.grand_total)}</span>
        </div>
      </div>

      {invoice.payments?.length > 0 && (
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
          <h4 className="font-bold text-sm text-slate-700 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block" />
            Payment Breakdown
          </h4>
          {invoice.payments.map((p, i) => (
            <div key={i} className="flex justify-between text-sm text-slate-600 mb-1 last:mb-0">
              <span className="capitalize">{p.payment_mode}</span>
              <span className="font-bold text-emerald-600">₹{money(p.amount)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
