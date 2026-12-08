import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useSaveUser } from '../hooks';
import { newUserForm, toPayload, userToForm } from '../utils';

/**
 * Create / edit dialog. Form state belongs to this one dialog and starts from the server row,
 * so it is plain useState; mount it only while open (it initialises once).
 */
export default function UserFormModal({ user, roles, onClose }) {
  const [form, setForm] = useState(() => (user ? userToForm(user) : newUserForm(roles)));
  const save = useSaveUser();
  const isEdit = !!user;
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const adminRoleId = roles.find((r) => r.name === 'admin')?.id;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate({ id: user?.id, payload: toPayload(form) }, { onSuccess: onClose });
  };

  return (
    <Modal title={isEdit ? 'Edit User' : 'Add New User'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name">
            <input type="text" required value={form.full_name} onChange={set('full_name')} className={inputClass} />
          </Field>
          <Field label="Username">
            <input type="text" required value={form.username} onChange={set('username')} className={inputClass} />
          </Field>
        </div>

        <Field label="Password" hint={isEdit ? '(Leave empty to keep current)' : undefined}>
          <input type="password" required={!isEdit} minLength={6} value={form.password} onChange={set('password')} className={inputClass} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone">
            <input type="text" value={form.phone} onChange={set('phone')} className={inputClass} />
          </Field>
          <Field label="Role">
            <select
              value={form.role_id}
              onChange={(e) => setForm((f) => ({ ...f, role_id: parseInt(e.target.value, 10) }))}
              className={inputClass}
            >
              {roles.map((r) => <option key={r.id} value={r.id}>{r.display_name}</option>)}
            </select>
          </Field>
        </div>

        {form.role_id === adminRoleId && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <ShieldAlert size={18} className="mt-0.5 shrink-0" />
            <p>This user will have full access to all settings, reports, and system configurations.</p>
          </div>
        )}

        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>
            {save.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create User'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
