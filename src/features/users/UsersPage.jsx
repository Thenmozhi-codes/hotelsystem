import { useEffect } from 'react';
import { Plus } from 'lucide-react';
import Spinner from '../../shared/ui/Spinner';
import { confirmAction } from '../../shared/ui/touch/confirm';
import UserFormModal from './components/UserFormModal';
import UserTable from './components/UserTable';
import { useDeleteUser, useRoles, useToggleUserStatus, useUsers } from './hooks';
import { useUsersStore } from './store';

export default function UsersPage() {
  const usersQ = useUsers();
  const rolesQ = useRoles();
  const toggle = useToggleUserStatus();
  const remove = useDeleteUser();

  const editingId = useUsersStore((s) => s.editingId);
  const { openCreate, openEdit, closeForm } = useUsersStore.getState();

  // Leaving the page must not reopen a half-finished dialog next time.
  useEffect(() => () => closeForm(), [closeForm]);

  if (usersQ.isPending || rolesQ.isPending) return <Spinner />;

  if (usersQ.isError || rolesQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load staff.{' '}
        <button onClick={() => [usersQ, rolesQ].forEach((q) => q.isError && q.refetch())} className="text-primary font-bold underline">
          Retry
        </button>
      </div>
    );
  }

  const users = usersQ.data;
  const editingUser = typeof editingId === 'number' ? users.find((u) => u.id === editingId) : null;
  const formOpen = editingId === 'new' || !!editingUser;

  const handleDelete = async (id) => {
    const u = users.find((x) => x.id === id);
    if (await confirmAction({ title: `Delete ${u?.full_name ?? 'this user'}?`, message: 'They will not be able to log in any more.', confirmLabel: 'Delete' })) remove.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] font-semibold text-slate-900">Staff</h1>
          <p className="text-base text-slate-500">Logins and roles for your team</p>
        </div>
        <button onClick={openCreate} className="bg-accent text-slate-900 active:brightness-95 h-[var(--tap)] px-5 text-base font-semibold rounded-xl flex items-center gap-2 transition-[filter,transform] active:scale-[0.98] cursor-pointer">
          <Plus size={20} />
          <span>Add user</span>
        </button>
      </div>

      <UserTable
        users={users}
        togglingId={toggle.isPending ? toggle.variables : null}
        onEdit={openEdit}
        onToggle={toggle.mutate}
        onDelete={handleDelete}
      />

      {formOpen && <UserFormModal key={editingId} user={editingUser} roles={rolesQ.data} onClose={closeForm} />}
    </div>
  );
}
