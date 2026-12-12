import { Pencil, Trash2 } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';
import ActionButton from '../../../shared/ui/touch/ActionButton';

export default function TableList({ tables, deletingId, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto overscroll-x-contain">
      <table className="w-full text-left border-collapse text-base">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
            <th className="px-4 py-3.5 font-semibold sm:px-6">Table</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Floor</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Seats</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Status</th>
            <th className="sticky right-0 bg-slate-50 px-4 py-3.5 font-semibold text-right sm:px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tables.map((table) => (
            <tr key={table.id} className="active:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900 sm:px-6">{table.table_no}</td>
              <td className="px-4 py-3 text-slate-600 sm:px-6">{table.floor}</td>
              <td className="px-4 py-3 text-slate-600 sm:px-6">{table.capacity}</td>
              <td className="px-4 py-3 sm:px-6">
                <Badge tone={table.is_active ? 'success' : 'neutral'} dot>{table.is_active ? 'Active' : 'Inactive'}</Badge>
              </td>
              <td className="sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] px-4 py-3 sm:px-6">
                <div className="flex justify-end gap-3">
                  <ActionButton icon={Pencil} label="Edit" onClick={() => onEdit(table.id)} />
                  <ActionButton icon={Trash2} label="Delete" tone="danger" disabled={deletingId === table.id} onClick={() => onDelete(table.id)} />
                </div>
              </td>
            </tr>
          ))}
          {tables.length === 0 && (
            <tr>
              <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                No tables yet. Tap “Add table” to create one.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
