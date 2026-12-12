import { tokenOf } from '../../../shared/lib/takeawayToken';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';
import ActionButton from '../../../shared/ui/touch/ActionButton';
import { paymentStatus } from '../utils';
import StatusBadge from './StatusBadge';

export default function InvoiceTable({ invoices, onView }) {
  return (
    <div className="overflow-x-auto overscroll-x-contain -mx-4 px-4">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-200 text-slate-500 text-sm">
            <th className="pb-3 font-semibold">Date & Time</th>
            <th className="pb-3 font-semibold">Invoice</th>
            <th className="pb-3 font-semibold">Order</th>
            <th className="pb-3 font-semibold">Table</th>
            <th className="pb-3 font-semibold text-right">Amount</th>
            <th className="pb-3 font-semibold text-center">Cashier</th>
            <th className="pb-3 font-semibold text-center">Status</th>
            <th className="sticky right-0 bg-white pb-3 font-semibold text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {invoices.map((inv) => (
            <tr key={inv.id} className="active:bg-slate-50 transition-colors">
              <td className="py-3 pr-4">
                <div className="font-medium text-slate-800">{format(new Date(inv.created_at), 'dd MMM yyyy')}</div>
                <div className="text-sm text-slate-400">{format(new Date(inv.created_at), 'hh:mm a')}</div>
              </td>
              <td className="py-3 pr-4 font-mono font-semibold text-primary text-base">{inv.invoice_number}</td>
              <td className="py-3 pr-4 text-slate-600 text-base">{inv.order_number}</td>
              <td className="py-3 pr-4 text-slate-600 text-base">{inv.table_no ? `${inv.table_no}` : `Takeaway ${tokenOf(inv) ?? ''}`}</td>
              <td className="py-3 pr-4 font-bold text-slate-800 text-right">₹{parseFloat(inv.grand_total).toFixed(2)}</td>
              <td className="py-3 pr-4 text-slate-600 text-sm text-center">{inv.generated_by_name || '—'}</td>
              <td className="py-3 pr-4 text-center"><StatusBadge status={paymentStatus(inv)} /></td>
              <td className="sticky right-0 bg-white py-3 pl-3 text-right shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)]">
                <ActionButton icon={FileText} label="View" onClick={() => onView(inv.id)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
