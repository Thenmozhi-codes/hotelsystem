import { Edit2, Trash2 } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';

export default function TableList({ tables, deletingId, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
            <th className="px-6 py-4 font-semibold">Table No</th>
            <th className="px-6 py-4 font-semibold">Floor</th>
            <th className="px-6 py-4 font-semibold">Capacity</th>
            <th className="px-6 py-4 font-semibold">Status</th>
            <th className="px-6 py-4 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tables.map((table) => (
            <tr key={table.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-medium text-slate-800">{table.table_no}</td>
              <td className="px-6 py-4 text-slate-600">{table.floor}</td>
              <td className="px-6 py-4 text-slate-600">{table.capacity} pax</td>
              <td className="px-6 py-4">
                <Badge tone={table.is_active ? 'success' : 'neutral'} dot>{table.is_active ? 'Active' : 'Inactive'}</Badge>
              </td>
              <td className="px-6 py-4 text-right space-x-3">
                <button onClick={() => onEdit(table.id)} className="text-blue-500 hover:text-blue-700 transition-colors cursor-pointer" title="Edit">
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => onDelete(table.id)}
                  disabled={deletingId === table.id}
                  className="text-danger hover:text-red-700 transition-colors cursor-pointer disabled:opacity-40"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
          {tables.length === 0 && (
            <tr>
              <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                No tables found. Click "Add Table" to create one.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
