import { format } from 'date-fns';
import { FileText } from 'lucide-react';
import { paymentStatus } from '../utils';
import StatusBadge from './StatusBadge';

export default function InvoiceTable({ invoices, onView }) {
  return (
    <div className="overflow-x-auto -mx-4 px-4">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
            <th className="pb-3 font-semibold">Date & Time</th>
            <th className="pb-3 font-semibold">Invoice</th>
            <th className="pb-3 font-semibold">Order</th>
            <th className="pb-3 font-semibold">Table</th>
            <th className="pb-3 font-semibold text-right">Amount</th>
            <th className="pb-3 font-semibold text-center">Cashier</th>
            <th className="pb-3 font-semibold text-center">Status</th>
            <th className="pb-3 font-semibold text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {invoices.map((inv) => (
            <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
              <td className="py-4">
                <div className="font-medium text-slate-800">{format(new Date(inv.created_at), 'dd MMM yyyy')}</div>
                <div className="text-xs text-slate-400">{format(new Date(inv.created_at), 'hh:mm a')}</div>
              </td>
              <td className="py-4 font-mono font-semibold text-primary text-sm">{inv.invoice_number}</td>
              <td className="py-4 text-slate-600 text-sm">{inv.order_number}</td>
              <td className="py-4 text-slate-600 text-sm">{inv.table_no ? `${inv.table_no}` : 'Takeaway'}</td>
              <td className="py-4 font-bold text-slate-800 text-right">₹{parseFloat(inv.grand_total).toFixed(2)}</td>
              <td className="py-4 text-slate-600 text-sm text-center">{inv.generated_by_name || '—'}</td>
              <td className="py-4 text-center"><StatusBadge status={paymentStatus(inv)} /></td>
              <td className="py-4 text-right">
                <button
                  onClick={() => onView(inv.id)}
                  className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors inline-flex items-center gap-1.5"
                  title="View Invoice"
                >
                  <FileText size={18} />
                  <span className="text-xs font-medium hidden sm:inline">View</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
