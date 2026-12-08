import { useState } from 'react';
import { toast } from 'sonner';
import { getImageUrl } from '../../../utils/imageUrl';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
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
      <form onSubmit={handleSubmit} className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Item Code">
            <input required type="text" maxLength={20} value={form.item_code} onChange={set('item_code')} className={inputClass} />
          </Field>
          <Field label="Item Name">
            <input required type="text" maxLength={150} value={form.item_name} onChange={set('item_name')} className={inputClass} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Category">
            <select required value={form.category_id} onChange={set('category_id')} className={inputClass}>
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Food Type">
            <select value={form.food_type} onChange={set('food_type')} className={inputClass}>
              <option value="veg">Vegetarian</option>
              <option value="non_veg">Non-Vegetarian</option>
              <option value="egg">Contains Egg</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Dine-In Price (₹)">
            <input
              required
              type="number"
              step="0.01"
              min="0"
              value={form.dine_in_price}
              onChange={(e) => setForm((f) => withDineInPrice(f, e.target.value))}
              className={inputClass}
            />
          </Field>
          <Field label="Takeaway Price (₹)">
            <input required type="number" step="0.01" min="0" value={form.takeaway_price} onChange={set('takeaway_price')} className={inputClass} />
          </Field>
        </div>

        <Field label="GST Percentage">
          <input required type="number" step="0.01" min="0" max="100" value={form.gst_percentage} onChange={set('gst_percentage')} className={inputClass} />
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
