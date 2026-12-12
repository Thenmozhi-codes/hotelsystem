import { Pencil, Trash2 } from 'lucide-react';
import { getImageUrl } from '../../../utils/imageUrl';
import ActionButton from '../../../shared/ui/touch/ActionButton';
import { formatPrice } from '../utils';

/** Big switch: the whole 48px+ button is the tap target, the pill inside is only the picture. */
function AvailabilitySwitch({ on, busy, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!on}
      disabled={busy}
      onClick={onToggle}
      className="inline-flex min-h-[var(--tap)] items-center gap-3 rounded-xl pr-2 text-base font-medium text-slate-700 disabled:opacity-60"
    >
      <span className={`relative inline-flex h-9 w-16 shrink-0 items-center rounded-full transition-colors duration-200 ${on ? 'bg-st-free' : 'bg-slate-300'}`}>
        <span className={`inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-8' : 'translate-x-1'}`} />
      </span>
      {on ? 'Available' : 'Out of stock'}
    </button>
  );
}

export default function ItemTable({ items, togglingId, deletingId, onToggle, onEdit, onDelete }) {
  return (
    <div className="flex-1 overflow-x-auto overscroll-x-contain">
      <table className="w-full text-left border-collapse whitespace-nowrap text-base">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
            <th className="px-4 py-3.5 font-semibold sm:px-6">Item</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Category</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Dine-in ₹</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Takeaway ₹</th>
            <th className="px-4 py-3.5 font-semibold sm:px-6">Availability</th>
            <th className="sticky right-0 bg-slate-50 px-4 py-3.5 font-semibold text-right sm:px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.length > 0 ? items.map((item) => (
            <tr key={item.id} className="active:bg-slate-50">
              <td className="px-4 py-3 sm:px-6">
                <div className="flex items-center gap-3">
                  {item.image ? (
                    <img src={getImageUrl(item.image)} alt="" className="h-14 w-14 rounded-xl object-cover bg-slate-100" />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-semibold text-sm">IMG</div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.item_name}</p>
                    <p className="text-sm text-slate-500">{item.item_code}{item.food_type ? ` · ${item.food_type.replace('_', ' ')}` : ''}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-600 sm:px-6">{item.category_name || 'Uncategorized'}</td>
              <td className="px-4 py-3 font-medium sm:px-6">{formatPrice(item.dine_in_price)}</td>
              <td className="px-4 py-3 font-medium sm:px-6">{formatPrice(item.takeaway_price)}</td>
              <td className="px-4 py-3 sm:px-6">
                <AvailabilitySwitch on={item.is_available} busy={togglingId === item.id} onToggle={() => onToggle(item)} />
              </td>
              <td className="sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] px-4 py-3 sm:px-6">
                <div className="flex justify-end gap-3">
                  <ActionButton icon={Pencil} label="Edit" onClick={() => onEdit(item.id)} />
                  <ActionButton icon={Trash2} label="Delete" tone="danger" disabled={deletingId === item.id} onClick={() => onDelete(item.id)} />
                </div>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                No menu items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
