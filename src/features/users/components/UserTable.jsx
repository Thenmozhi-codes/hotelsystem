import { Edit2, Trash2 } from 'lucide-react';

export default function UserTable({ users, togglingId, onEdit, onToggle, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Name / Username</th>
              <th className="px-6 py-4 font-semibold">Role</th>
              <th className="px-6 py-4 font-semibold">Contact</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-800">{u.full_name}</p>
                  <p className="text-sm text-slate-500">@{u.username}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                    {u.role_display_name}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  <p>{u.phone || 'N/A'}</p>
                  <p className="text-xs text-slate-400">{u.email}</p>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => onToggle(u.id)}
                    disabled={togglingId === u.id}
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60 ${u.is_active ? 'bg-success/10 text-success hover:bg-success/20' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                  >
                    {u.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-6 py-4 text-right space-x-3">
                  <button onClick={() => onEdit(u.id)} className="text-blue-500 hover:text-blue-700 transition-colors" title="Edit">
                    <Edit2 size={18} />
                  </button>
                  {u.role_name !== 'admin' && (
                    <button onClick={() => onDelete(u.id)} className="text-danger hover:text-red-700 transition-colors" title="Delete">
                      <Trash2 size={18} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
