import { Printer, Receipt, X } from 'lucide-react';
import { ReceiptPaper } from '../../billing/components/InvoicePreview';

const handlePrint = () => window.print();

/** Receipt dialog. State (which invoice, loading, error) is owned by the page. */
export default function InvoiceModal({ invoice, isLoading, isError, onRetry, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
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
  const st = invoice.settings;
  const num = (v) => parseFloat(v) || 0;
  const gst = invoice.invoice_type === 'gst' || num(invoice.total_tax) > 0;
  const modes = [...new Set((invoice.payments ?? []).map((p) => p.payment_mode))].join(' + ');
  return (
    <div className="flex-1 overflow-y-auto bg-slate-100 p-5">
      <ReceiptPaper
        shop={{
          name: st?.restaurant_name || 'Restaurant',
          address: st?.address || '',
          phone: st?.phone || '',
          gstin: st?.gstin || '',
          currency: st?.currency_symbol || '₹',
        }}
        gst={gst}
        meta={{
          invoiceNo: invoice.invoice_number,
          date: new Date(invoice.created_at),
          tableNo: invoice.table_no ? `T-${invoice.table_no}` : null,
          server: invoice.generated_by_name,
        }}
        items={(invoice.items ?? []).map((i) => ({ name: i.item_name, qty: i.quantity, amount: i.total_price }))}
        totals={{
          subtotal: num(invoice.subtotal),
          discount: num(invoice.discount_amount),
          tax: num(invoice.total_tax),
          service: num(invoice.service_charge),
          roundOff: num(invoice.round_off),
          grandTotal: num(invoice.grand_total),
        }}
        paymentMode={modes || 'pending'}
        footer={st?.invoice_footer}
      />
    </div>
  );
}
