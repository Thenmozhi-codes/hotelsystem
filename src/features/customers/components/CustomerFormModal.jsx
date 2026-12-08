import { useState } from 'react';
import { UserRound } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useSaveCustomer } from '../hooks';

export default function CustomerFormModal({ customer, onClose }) {
  const [form, setForm] = useState(() => ({ name: customer?.name || '', phone: customer?.phone || '', email: customer?.email || '', address: customer?.address || '' }));
  const save = useSaveCustomer();
  const isEdit = Boolean(customer);
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (save.isPending) return;
    // Send empty strings for optional fields: the existing API validators accept these
    // as omitted values, while explicit nulls can fail the address validator.
    const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]));
    save.mutate({ id: customer?.id, payload }, { onSuccess: onClose });
  };

  return (
    <Modal
      title={isEdit ? 'Edit Customer' : 'Add Customer'}
      description="Customer contact information"
      icon={<UserRound size={20} />}
      size="lg"
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4 p-6">
        <Field label="Customer name" required>
          <input required maxLength={100} value={form.name} onChange={update('name')} className={inputClass} placeholder="Enter customer name" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone number">
            <input maxLength={20} value={form.phone} onChange={update('phone')} className={inputClass} placeholder="Enter phone number" />
          </Field>
          <Field label="Email address">
            <input type="email" maxLength={100} value={form.email} onChange={update('email')} className={inputClass} placeholder="name@example.com" />
          </Field>
        </div>
        <Field label="Address">
          <textarea rows={3} value={form.address} onChange={update('address')} className={`${inputClass} resize-y`} placeholder="Enter customer address" />
        </Field>
        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Add customer'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
