import { useState } from 'react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useSaveCategory } from '../hooks';
import { categoryToForm, newCategoryForm, toCategoryPayload } from '../utils';

/** Create / edit dialog. Mount it only while open: the form starts from the server row once. */
export default function CategoryFormModal({ category, onClose }) {
  const [form, setForm] = useState(() => (category ? categoryToForm(category) : newCategoryForm()));
  const save = useSaveCategory();
  const isEdit = !!category;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate({ id: category?.id, payload: toCategoryPayload(form) }, { onSuccess: onClose });
  };

  return (
    <Modal title={isEdit ? 'Edit Category' : 'Add Category'} size="sm" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
        <Field label="Name">
          <input required type="text" maxLength={100} value={form.name} onChange={set('name')} className={inputClass} />
        </Field>
        <Field label="Display Order">
          <input type="text" inputMode="numeric" pattern="[0-9]*" value={form.display_order} onChange={set('display_order')} className={inputClass} />
        </Field>
        <label htmlFor="categoryActive" className="flex min-h-[var(--tap)] cursor-pointer items-center gap-3 pt-2 text-base font-medium text-slate-700">
          <input
            id="categoryActive"
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
            className="h-7 w-7 cursor-pointer rounded accent-primary"
          />
          Active
        </label>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose} disabled={save.isPending}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? 'Saving...' : 'Save Category'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
