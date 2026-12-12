import { useState } from 'react';
import { toast } from 'sonner';
import { getImageUrl } from '../../../utils/imageUrl';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import TouchSelect from '../../../shared/ui/touch/TouchSelect';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useSaveMenuItem } from '../hooks';
import { itemToForm, MAX_IMAGE_BYTES, newItemForm, toItemPayload, withDineInPrice } from '../utils';

const fileClass = `${inputClass} file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/15`;

/**
 * Create / edit dialog for a menu item. Mount it only while open: the form starts from the server row once.
 * `item` is the live row, so the payload always carries its current stock status (see toItemPayload).
 */
export default function ItemFormModal({ item, categories, onClose }) {
  const [form, setForm] = useState(() => (item ? itemToForm(item) : newItemForm(categories)));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(() => (item?.image ? getImageUrl(item.image) : null));
  const save = useSaveMenuItem();
  const isEdit = !!item;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image must be smaller than 5 MB');
      e.target.value = '';
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate({ id: item?.id, payload: toItemPayload(form, item), imageFile }, { onSuccess: onClose });
  };

  return (
    <Modal title={isEdit ? 'Edit Menu Item' : 'Add Menu Item'} size="xl" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Item Code">
            <input required type="text" maxLength={20} value={form.item_code} onChange={set('item_code')} className={inputClass} />
          </Field>
          <Field label="Item Name">
            <input required type="text" maxLength={150} value={form.item_name} onChange={set('item_name')} className={inputClass} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category">
            <TouchSelect title="Category" placeholder="Select category" required value={form.category_id} onChange={(v) => setForm((f) => ({ ...f, category_id: v }))} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
          </Field>
          <Field label="Food Type">
            <TouchSelect title="Food type" value={form.food_type} onChange={(v) => setForm((f) => ({ ...f, food_type: v }))} options={[{ value: 'veg', label: 'Vegetarian' }, { value: 'non_veg', label: 'Non-vegetarian' }, { value: 'egg', label: 'Contains egg' }]} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Dine-In Price (₹)">
            <input
              required
              type="text"
              inputMode="decimal"
              value={form.dine_in_price}
              onChange={(e) => setForm((f) => withDineInPrice(f, e.target.value))}
              className={inputClass}
            />
          </Field>
          <Field label="Takeaway Price (₹)">
            <input required type="text" inputMode="decimal" value={form.takeaway_price} onChange={set('takeaway_price')} className={inputClass} />
          </Field>
        </div>

        <Field label="GST Percentage">
          <input required type="text" inputMode="decimal" value={form.gst_percentage} onChange={set('gst_percentage')} className={inputClass} />
        </Field>

        <Field label="Description">
          <textarea value={form.description} onChange={set('description')} className={inputClass} rows="2" />
        </Field>

        <Field label="Image Upload" hint="(Optional)">
          <div className="flex items-center gap-4">
            {imagePreview && (
              <img src={imagePreview} alt="Preview" className="h-16 w-16 rounded-xl border border-slate-200 bg-slate-100 object-cover shadow-sm" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className={fileClass} />
          </div>
        </Field>

        <ModalFooter>
          <Button variant="ghost" onClick={onClose} disabled={save.isPending}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? 'Saving...' : 'Save Item'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
