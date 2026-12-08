import { memo, useMemo } from 'react';
import { ArrowLeft, Package, Search, Tag, UtensilsCrossed } from 'lucide-react';
import { getImageUrl } from '../../../utils/imageUrl';
import { useCartStore, selectQuantityOf } from '../../cart/store';
import { filterMenu, getUnitPrice } from '../../menu/utils';
import { useServerStore } from '../store';

const FoodTypeDot = ({ type }) => {
  if (type === 'veg')
    return <div className="w-3 h-3 border border-green-600 bg-white rounded-sm flex items-center justify-center"><div className="w-1.5 h-1.5 bg-green-600 rounded-full" /></div>;
  if (type === 'non_veg')
    return <div className="w-3 h-3 border border-red-600 bg-white rounded-sm flex items-center justify-center"><div className="w-1.5 h-1.5 bg-red-600 rounded-full" /></div>;
  return null;
};

// Each card subscribes only to ITS quantity, so adding one item re-renders one card.
const MenuItemCard = memo(function MenuItemCard({ item, mode }) {
  const addItem = useCartStore((s) => s.addItem);
  const quantity = useCartStore(selectQuantityOf(item.id));

  return (
    <button
      onClick={() => addItem(item, mode)}
      disabled={!item.is_available}
      className={`
        relative flex flex-col bg-white rounded-2xl border shadow-sm overflow-hidden text-left transition-all active:scale-95
        ${quantity > 0 ? 'border-primary ring-1 ring-primary' : 'border-slate-200'}
        ${!item.is_available ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary hover:shadow-md'}
      `}
    >
      <div className="h-28 md:h-32 bg-slate-100 w-full relative">
        {item.image ? (
          <img src={getImageUrl(item.image)} alt={item.item_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <UtensilsCrossed size={28} />
          </div>
        )}
        {!item.is_available && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-danger text-white px-2 py-0.5 rounded-full text-[10px] font-bold">Out of Stock</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <FoodTypeDot type={item.food_type} />
        </div>
      </div>
      <div className="p-2 md:p-3">
        <p className="text-[10px] text-slate-400 font-mono">{item.item_code}</p>
        <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{item.item_name}</h4>
        <p className="text-primary font-bold mt-1 text-sm">₹{getUnitPrice(item, mode).toFixed(2)}</p>
      </div>
      {quantity > 0 && (
        <div className="absolute bottom-2 right-2 bg-primary text-white px-2 py-1 rounded-full text-[10px] font-bold shadow-sm">
          {quantity} added
        </div>
      )}
    </button>
  );
});

export default function MenuPanel({ menu, categories, selectedTable, onBack }) {
  const mode = useServerStore((s) => s.mode);
  const activeCategory = useServerStore((s) => s.activeCategory);
  const searchQuery = useServerStore((s) => s.searchQuery);
  const setActiveCategory = useServerStore((s) => s.setActiveCategory);
  const setSearchQuery = useServerStore((s) => s.setSearchQuery);

  const filtered = useMemo(() => filterMenu(menu, activeCategory, searchQuery), [menu, activeCategory, searchQuery]);

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-0 overflow-hidden">
      <div className="p-3 md:p-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0 gap-2">
        <button
          onClick={onBack}
          className="flex items-center justify-center gap-1.5 text-slate-600 hover:text-primary bg-slate-100 px-3 py-2 rounded-xl transition-colors font-medium shrink-0"
        >
          <ArrowLeft size={20} /> <span className="hidden sm:inline">Back</span>
        </button>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="search"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
          />
        </div>
        {mode === 'dinein' && selectedTable && (
          <span className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm shrink-0">
            Table {selectedTable.table_no}
          </span>
        )}
        {mode === 'takeaway' && (
          <span className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-sm shrink-0 flex items-center gap-1">
            <Package size={14} /> Takeaway
          </span>
        )}
      </div>

      <div className="flex overflow-x-auto p-3 gap-2 bg-white border-b border-slate-200 shrink-0 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`
              whitespace-nowrap px-4 py-1.5 rounded-full font-medium transition-colors text-sm flex items-center gap-1.5
              ${activeCategory === cat.id ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
            `}
          >
            {cat.id === 'all' && <Tag size={14} />}
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 md:p-5 pb-24 lg:pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} mode={mode} />
          ))}
        </div>
        {filtered.length === 0 && <div className="text-center py-12 text-slate-400">No items found.</div>}
      </div>
    </div>
  );
}
