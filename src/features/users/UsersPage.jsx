import { useEffect } from 'react';
import { Plus } from 'lucide-react';
import Spinner from '../../shared/ui/Spinner';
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

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    remove.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Staff Management</h1>
          <p className="text-slate-500">Manage user accounts and roles</p>
        </div>
        <button onClick={openCreate} className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors">
          <Plus size={20} />
          <span>Add User</span>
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
