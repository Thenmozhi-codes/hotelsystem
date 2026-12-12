import { useState } from 'react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useSaveTable } from '../hooks';
import { newTableForm, tableToForm, toPayload } from '../utils';

/** Create / edit dialog. Mount it only while open: the form starts from the server row once. */
export default function TableFormModal({ table, onClose }) {
  const [form, setForm] = useState(() => (table ? tableToForm(table) : newTableForm()));
  const save = useSaveTable();
  const isEdit = !!table;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate({ id: table?.id, payload: toPayload(form) }, { onSuccess: onClose });
  };

  return (
    <Modal title={isEdit ? 'Edit Table' : 'Add New Table'} size="sm" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
        <Field label="Table Number">
          <input type="text" required maxLength={20} value={form.table_no} onChange={set('table_no')} className={inputClass} placeholder="e.g. T-01" />
        </Field>

        <Field label="Floor / Area">
          <input type="text" required maxLength={50} value={form.floor} onChange={set('floor')} className={inputClass} placeholder="e.g. Ground Floor, Balcony" />
        </Field>

        <Field label="Capacity">
          <input type="text" inputMode="numeric" pattern="[0-9]*" required value={form.capacity} onChange={set('capacity')} className={inputClass} />
        </Field>

        <label htmlFor="isActive" className="flex min-h-[var(--tap)] cursor-pointer items-center gap-3 pt-2 text-base font-medium text-slate-700">
          <input
            type="checkbox"
            id="isActive"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
            className="h-7 w-7 cursor-pointer rounded accent-primary"
          />
          Table is active and available for use
        </label>

        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Table'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
