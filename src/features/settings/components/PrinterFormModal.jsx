import { useState } from 'react';
import { Printer } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import TouchSelect from '../../../shared/ui/touch/TouchSelect';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useAllCategories } from '../../menu/hooks';
import { useSavePrinter } from '../hooks';

export default function PrinterFormModal({ printer, onClose }) {
  const categoriesQ = useAllCategories();
  const save = useSavePrinter();
  const [form, setForm] = useState(() => ({
    name: printer?.name || '',
    ip_address: printer?.ip_address || '',
    port: printer?.port ?? 9100,
    printer_type: printer?.printer_type || 'kitchen',
    paper_width: printer?.paper_width ?? 80,
    is_active: printer ? Boolean(printer.is_active) : true,
    category_ids: printer?.categories?.map((category) => Number(category.id)) || [],
  }));
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggleCategory = (id) => setForm((current) => ({
    ...current,
    category_ids: current.category_ids.includes(Number(id))
      ? current.category_ids.filter((value) => value !== Number(id))
      : [...current.category_ids, Number(id)],
  }));
  const submit = (event) => {
    event.preventDefault();
    save.mutate({
      id: printer?.id,
      payload: {
        ...form,
        port: Number(form.port),
        paper_width: Number(form.paper_width),
        is_active: form.is_active ? 1 : 0,
        category_ids: form.category_ids,
      },
    }, { onSuccess: onClose });
  };

  return (
    <Modal
      title={printer ? 'Edit Printer' : 'Add Printer'}
      description="Configure the network printer and its routing."
      icon={<Printer size={20} />}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Printer name">
            <input required maxLength={100} value={form.name} onChange={set('name')} className={inputClass} placeholder="Kitchen Printer" />
          </Field>
          <Field label="IP address">
            <input required type="text" inputMode="decimal" value={form.ip_address} onChange={set('ip_address')} className={inputClass} placeholder="192.168.1.100" />
          </Field>
          <Field label="Port">
            <input required type="text" inputMode="numeric" pattern="[0-9]*" value={form.port} onChange={set('port')} className={inputClass} />
          </Field>
          <Field label="Printer type">
            <TouchSelect title="Printer type" value={form.printer_type} onChange={(v) => setForm((c) => ({ ...c, printer_type: v }))} options={[{ value: 'kitchen', label: 'Kitchen' }, { value: 'cashier', label: 'Cashier' }, { value: 'bar', label: 'Bar' }]} />
          </Field>
          <Field label="Paper width">
            <TouchSelect title="Paper width" value={form.paper_width} onChange={(v) => setForm((c) => ({ ...c, paper_width: Number(v) }))} options={[{ value: 58, label: '58 mm' }, { value: 80, label: '80 mm' }]} />
          </Field>
          <label className="flex min-h-[var(--tap)] cursor-pointer items-center gap-3 text-base font-medium text-slate-700 sm:mt-7">
            <input type="checkbox" checked={form.is_active} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))} className="h-7 w-7 cursor-pointer accent-primary" />
            Active printer
          </label>
        </div>

        <Field label="Assigned categories" hint="(leave empty for none)">
          {categoriesQ.isPending ? (
            <p className="text-sm text-slate-500">Loading categories…</p>
          ) : categoriesQ.isError ? (
            <button type="button" onClick={() => categoriesQ.refetch()} className="text-sm text-danger underline">Couldn't load categories. Retry</button>
          ) : categoriesQ.data?.length ? (
            <div className="touch-scroll grid max-h-56 grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              {categoriesQ.data.map((category) => (
                <label key={category.id} className="flex min-h-[var(--tap)] cursor-pointer items-center gap-3 rounded-lg px-2 text-base text-slate-700 active:bg-slate-50">
                  <input type="checkbox" checked={form.category_ids.includes(Number(category.id))} onChange={() => toggleCategory(category.id)} className="h-6 w-6 cursor-pointer accent-primary" />
                  {category.name}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No categories available.</p>
          )}
        </Field>

        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending} disabled={categoriesQ.isPending}>
            {save.isPending ? 'Saving…' : printer ? 'Save Changes' : 'Create Printer'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
