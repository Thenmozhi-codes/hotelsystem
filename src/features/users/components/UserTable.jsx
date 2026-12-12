import { Pencil, Trash2 } from 'lucide-react';
import ActionButton from '../../../shared/ui/touch/ActionButton';

export default function UserTable({ users, togglingId, onEdit, onToggle, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto overscroll-x-contain">
        <table className="w-full text-left border-collapse text-base">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
              <th className="px-4 py-3.5 font-semibold sm:px-6">Name</th>
              <th className="px-4 py-3.5 font-semibold sm:px-6">Role</th>
              <th className="px-4 py-3.5 font-semibold sm:px-6">Contact</th>
              <th className="px-4 py-3.5 font-semibold sm:px-6">Status</th>
              <th className="sticky right-0 bg-slate-50 px-4 py-3.5 font-semibold text-right sm:px-6">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="active:bg-slate-50">
                <td className="px-4 py-3 sm:px-6">
                  <p className="font-semibold text-slate-900">{u.full_name}</p>
                  <p className="text-sm text-slate-500">@{u.username}</p>
                </td>
                <td className="px-4 py-3 sm:px-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-slate-100 text-slate-800 capitalize">
                    {u.role_display_name}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600 sm:px-6">
                  <p>{u.phone || 'N/A'}</p>
                  <p className="text-sm text-slate-400">{u.email}</p>
                </td>
                <td className="px-4 py-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => onToggle(u.id)}
                    disabled={togglingId === u.id}
                    aria-label={u.is_active ? 'Active. Tap to deactivate' : 'Inactive. Tap to activate'}
                    className={`min-h-[var(--tap)] min-w-24 px-4 rounded-xl text-base font-semibold cursor-pointer transition-colors disabled:opacity-60 ${u.is_active ? 'bg-success/10 text-success active:bg-success/20' : 'bg-slate-100 text-slate-500 active:bg-slate-200'}`}
                  >
                    {u.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] px-4 py-3 sm:px-6">
                  <div className="flex justify-end gap-3">
                    <ActionButton icon={Pencil} label="Edit" onClick={() => onEdit(u.id)} />
                    {u.role_name !== 'admin' && <ActionButton icon={Trash2} label="Delete" tone="danger" onClick={() => onDelete(u.id)} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
