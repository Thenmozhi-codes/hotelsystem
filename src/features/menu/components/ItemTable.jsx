import { Edit2, Trash2 } from 'lucide-react';
import { getImageUrl } from '../../../utils/imageUrl';
import { formatPrice } from '../utils';

export default function ItemTable({ items, togglingId, deletingId, onToggle, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto flex-1">
      <table className="w-full text-left border-collapse whitespace-nowrap">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
            <th className="px-6 py-4 font-semibold">Image / Code</th>
            <th className="px-6 py-4 font-semibold">Item Name</th>
            <th className="px-6 py-4 font-semibold">Category</th>
            <th className="px-6 py-4 font-semibold">Dine-In ₹</th>
            <th className="px-6 py-4 font-semibold">Take-Away ₹</th>
            <th className="px-6 py-4 font-semibold">Availability</th>
            <th className="px-6 py-4 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.length > 0 ? items.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  {item.image ? (
                    <img src={getImageUrl(item.image)} alt={item.item_name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">IMG</div>
                  )}
                  <span className="font-mono text-sm text-slate-500">{item.item_code}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <p className="font-semibold text-slate-800">{item.item_name}</p>
                <p className="text-xs text-slate-500 capitalize">{item.food_type?.replace('_', ' ') || ''}</p>
              </td>
              <td className="px-6 py-4 text-slate-600">{item.category_name || 'Uncategorized'}</td>
              <td className="px-6 py-4 font-medium">{formatPrice(item.dine_in_price)}</td>
              <td className="px-6 py-4 font-medium">{formatPrice(item.takeaway_price)}</td>
              <td className="px-6 py-4">
                <button
                  onClick={() => onToggle(item)}
                  disabled={togglingId === item.id}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60 ${
                    item.is_available ? 'bg-primary' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={!!item.is_available}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                      item.is_available ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="ml-2 text-xs font-medium text-slate-500">
                  {item.is_available ? 'Available' : 'Out of Stock'}
                </span>
              </td>
              <td className="px-6 py-4 text-right space-x-3">
                <button onClick={() => onEdit(item.id)} className="text-blue-500 hover:text-blue-700 cursor-pointer" title="Edit">
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="text-danger hover:text-red-700 cursor-pointer disabled:opacity-40"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                No menu items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
