import { Pencil, Trash2 } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';
import ActionButton from '../../../shared/ui/touch/ActionButton';

export default function CategoryTable({ categories, deletingId, onEdit, onDelete }) {
  return (
    <div className="flex-1 overflow-x-auto overscroll-x-contain">
      <table className="w-full text-left border-collapse whitespace-nowrap text-base">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
            <th className="px-4 py-3.5 font-semibold sm:px-6">Name</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Display order</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Status</th>
            <th className="sticky right-0 bg-slate-50 px-4 py-3.5 font-semibold text-right sm:px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {categories.length > 0 ? categories.map((cat) => (
            <tr key={cat.id} className="active:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900 sm:px-6">{cat.name}</td>
              <td className="px-4 py-3 text-slate-600 sm:px-6">{cat.display_order}</td>
              <td className="px-4 py-3 sm:px-6">
                <Badge tone={cat.is_active ? 'success' : 'neutral'} dot>{cat.is_active ? 'Active' : 'Inactive'}</Badge>
              </td>
              <td className="sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] px-4 py-3 sm:px-6">
                <div className="flex justify-end gap-3">
                  <ActionButton icon={Pencil} label="Edit" onClick={() => onEdit(cat.id)} />
                  <ActionButton icon={Trash2} label="Delete" tone="danger" disabled={deletingId === cat.id} onClick={() => onDelete(cat.id)} />
                </div>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                No categories found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
