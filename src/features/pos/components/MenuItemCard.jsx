import { memo } from 'react';
import { motion } from 'motion/react';
import { PackageCheck, PackageX } from 'lucide-react';
import { getMenuItemFallbackImage, getMenuItemImage } from '../../../utils/menuItemImage';
import { selectQuantityOf, useCartStore } from '../../cart/store';
import { getUnitPrice } from '../../menu/utils';
import { formatPriceShort } from '../utils';
import FoodTypeMark from './FoodTypeMark';

/**
 * One menu tile. It reads only its own quantity from the cart, so adding another item never re-renders
 * the rest of the grid. `onToggleStock` must be a stable function for memo to help.
 */
const MenuItemCard = memo(function MenuItemCard({ item, mode, onToggleStock }) {
  const addItem = useCartStore((s) => s.addItem);
  const qty = useCartStore(selectQuantityOf(item.id));
  const available = !!item.is_available;

  return (
    <motion.div
      whileTap={available ? { scale: 0.97 } : undefined}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${
        qty > 0 ? 'border-primary/50 ring-1 ring-primary/30' : 'border-slate-200'
      } ${available ? 'hover:shadow-md' : 'opacity-60'}`}
    >
      <button
        type="button"
        onClick={() => available && addItem(item, mode)}
        disabled={!available}
        className="flex flex-1 cursor-pointer flex-col text-left disabled:cursor-not-allowed"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
          {item.image ? (
            <img src={getMenuItemImage(item)} alt={item.item_name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getMenuItemFallbackImage(item); }} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-5xl font-semibold text-slate-300">
              {item.item_name.charAt(0).toUpperCase()}
            </div>
          )}
          <FoodTypeMark type={item.food_type} className="absolute left-2 top-2 shadow-sm" />

          {qty > 0 && (
            <motion.span
              key={qty}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="absolute right-2 top-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white shadow-md"
            >
              ×{qty}
            </motion.span>
          )}

          {!available && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
              <span className="rounded-full bg-danger px-3 py-1 text-xs font-bold text-white">Out of Stock</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-1 p-3">
          <h4 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900">{item.item_name}</h4>
          <div className="flex items-baseline gap-2 pr-8">
            <span className="text-base font-bold text-primary">{formatPriceShort(getUnitPrice(item, mode))}</span>
            {item.item_code && <span className="font-mono text-[11px] text-slate-400">{item.item_code}</span>}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onToggleStock(item)}
        title={available ? 'Mark out of stock' : 'Restore stock'}
        aria-label={available ? 'Mark out of stock' : 'Restore stock'}
        className={`absolute bottom-2 right-2 cursor-pointer rounded-lg p-1.5 transition-colors ${
          available ? 'text-slate-300 hover:bg-danger/10 hover:text-danger' : 'bg-white text-success hover:bg-success/10'
        }`}
      >
        {available ? <PackageX size={15} /> : <PackageCheck size={15} />}
      </button>
    </motion.div>
  );
});

export default MenuItemCard;
