import { Edit2, Trash2 } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';

export default function CategoryTable({ categories, deletingId, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto flex-1">
      <table className="w-full text-left border-collapse whitespace-nowrap">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
            <th className="px-6 py-4 font-semibold">Category Name</th>
            <th className="px-6 py-4 font-semibold">Display Order</th>
            <th className="px-6 py-4 font-semibold">Status</th>
            <th className="px-6 py-4 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {categories.length > 0 ? categories.map((cat) => (
            <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-semibold text-slate-800">{cat.name}</td>
              <td className="px-6 py-4 text-slate-600">{cat.display_order}</td>
              <td className="px-6 py-4">
                <Badge tone={cat.is_active ? 'success' : 'neutral'} dot>{cat.is_active ? 'Active' : 'Inactive'}</Badge>
              </td>
              <td className="px-6 py-4 text-right space-x-3">
                <button onClick={() => onEdit(cat.id)} className="text-blue-500 hover:text-blue-700 cursor-pointer" title="Edit">
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => onDelete(cat.id)}
                  disabled={deletingId === cat.id}
                  className="text-danger hover:text-red-700 cursor-pointer disabled:opacity-40"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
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
