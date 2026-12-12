import { tokenOf } from '../../../shared/lib/takeawayToken';
import { Printer, Receipt } from 'lucide-react';
import FullPage from '../../../shared/ui/FullPage';
import { ReceiptPaper } from '../../billing/components/InvoicePreview';

const handlePrint = () => window.print();

/** Receipt page. State (which invoice, loading, error) is owned by the page. */
export default function InvoiceModal({ invoice, isLoading, isError, onRetry, onClose }) {
  return (
    <FullPage
      title="Invoice details"
      description={invoice?.invoice_number}
      icon={<Receipt size={24} />}
      size="sm"
      card={false}
      onClose={onClose}
      actions={invoice && (
        <button type="button" onClick={handlePrint} className="flex h-[var(--tap)] cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 text-base font-semibold text-slate-900 active:brightness-95">
          <Printer size={20} /> Print
        </button>
      )}
      footer={(
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="flex h-[var(--tap-lg)] cursor-pointer items-center justify-center rounded-2xl border border-slate-300 bg-white text-lg font-semibold text-slate-800 active:bg-slate-100">
            Close
          </button>
          <button type="button" onClick={handlePrint} disabled={!invoice} className="flex h-[var(--tap-lg)] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-accent text-lg font-semibold text-slate-900 active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50">
            <Printer size={20} /> Print
          </button>
        </div>
      )}
    >
      {isLoading && (
        <div className="flex justify-center p-12">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-center gap-4 p-10 text-center text-lg text-slate-600">
          Failed to fetch invoice details.
          <button type="button" onClick={onRetry} className="h-[var(--tap)] cursor-pointer rounded-xl bg-accent px-6 text-base font-semibold text-slate-900 active:brightness-95">Retry</button>
        </div>
      )}

      {invoice && <ReceiptBody invoice={invoice} />}
    </FullPage>
  );
}

function ReceiptBody({ invoice }) {
  const st = invoice.settings;
  const num = (v) => parseFloat(v) || 0;
  const gst = invoice.invoice_type === 'gst' || num(invoice.total_tax) > 0;
  const modes = [...new Set((invoice.payments ?? []).map((p) => p.payment_mode))].join(' + ');
  return (
    <div className="rounded-2xl bg-slate-100 p-5">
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
          token: tokenOf(invoice),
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
