import { useState } from 'react';
import Badge from '../../../shared/ui/Badge';
import { Pencil, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import Spinner from '../../../shared/ui/Spinner';
import { usePrinters, useTestPrint, useDeletePrinter } from '../hooks';
import PrinterFormModal from './PrinterFormModal';
import { confirmAction } from '../../../shared/ui/touch/confirm';
import ActionButton from '../../../shared/ui/touch/ActionButton';

export default function PrintersTab() {
  const [editingPrinter, setEditingPrinter] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const printersQ = usePrinters();
  const testPrint = useTestPrint();
  const deletePrinter = useDeletePrinter();

  if (printersQ.isPending) return <Spinner />;
  if (printersQ.isError) return <div className="p-8 text-center text-slate-600">Couldn't load printers. <button onClick={() => printersQ.refetch()} className="font-bold text-primary underline">Retry</button></div>;

  const printers = printersQ.data || [];
  const openCreate = () => { setEditingPrinter(null); setShowForm(true); };
  const openEdit = (printer) => { setEditingPrinter(printer); setShowForm(true); };
  const remove = async (printer) => {
    if (await confirmAction({ title: `Delete ${printer.name}?`, message: 'Tickets will stop printing here.', confirmLabel: 'Delete' })) deletePrinter.mutate(printer.id);
  };
  const testingId = testPrint.isPending ? testPrint.variables : null;
  const deletingId = deletePrinter.isPending ? deletePrinter.variables : null;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3"><div className="rounded-xl bg-primary/10 p-2.5"><Printer className="text-primary" size={22} /></div><div><h3 className="text-lg font-bold text-slate-800">Network Printers</h3><p className="text-sm text-slate-500">Receipt and kitchen printers</p></div></div>
          <div className="flex gap-2"><button type="button" onClick={() => printersQ.refetch()} className="inline-flex h-[var(--tap)] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-base font-semibold text-slate-700 active:bg-slate-100"><RefreshCw size={18} /> Refresh</button><button type="button" onClick={openCreate} className="inline-flex h-[var(--tap)] items-center justify-center gap-2 rounded-xl bg-accent px-5 text-base font-semibold text-slate-900 active:brightness-95"><Plus size={18} /> Add printer</button></div>
        </div>
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[760px] text-left text-base">
            <thead><tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-500"><th className="px-6 py-3 font-semibold">Printer Name</th><th className="px-6 py-3 font-semibold">IP Address</th><th className="px-6 py-3 font-semibold">Type</th><th className="px-6 py-3 font-semibold">Categories</th><th className="px-6 py-3 font-semibold">Status</th><th className="sticky right-0 bg-slate-50 px-6 py-3 text-right font-semibold">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {printers.map((printer) => <tr key={printer.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-6 py-4"><div className="font-semibold text-slate-800">{printer.name}</div><div className="mt-0.5 text-sm text-slate-400">{printer.paper_width || 80} mm paper</div></td>
                <td className="px-6 py-4 font-mono text-sm text-slate-600">{printer.ip_address}:{printer.port}</td>
                <td className="px-6 py-4"><span className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-medium capitalize text-slate-600">{printer.printer_type}</span></td>
                <td className="px-6 py-4"><div className="flex max-w-xs flex-wrap gap-1">{printer.categories?.map((category) => <span key={category.id} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-sm text-slate-600">{category.name}</span>)}{(!printer.categories || printer.categories.length === 0) && <span className="text-sm text-slate-400">None assigned</span>}</div></td>
                <td className="px-6 py-4"><Badge tone={printer.is_active ? 'success' : 'neutral'} dot>{printer.is_active ? 'Active' : 'Inactive'}</Badge></td>
                <td className="sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] px-6 py-4"><div className="flex items-center justify-end gap-3 whitespace-nowrap"><ActionButton label={testingId === printer.id ? 'Sending…' : 'Test print'} icon={Printer} onClick={() => testPrint.mutate(printer.id)} disabled={testingId === printer.id || !printer.is_active} /><ActionButton icon={Pencil} label="Edit" onClick={() => openEdit(printer)} /><ActionButton icon={Trash2} label="Delete" tone="danger" disabled={deletingId === printer.id} onClick={() => remove(printer)} /></div></td>
              </tr>)}
              {printers.length === 0 && <tr><td colSpan="6" className="px-6 py-12 text-center"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400"><Printer size={22} /></div><p className="font-semibold text-slate-700">No printers configured</p><p className="mt-1 text-sm text-slate-500">Add your first network printer to get started.</p><button type="button" onClick={openCreate} className="mt-4 inline-flex h-[var(--tap)] items-center rounded-xl bg-accent px-5 text-base font-semibold text-slate-900 active:brightness-95">Add printer</button></td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {showForm && <PrinterFormModal printer={editingPrinter} onClose={() => setShowForm(false)} />}
    </div>
  );
}
