import { memo, useMemo } from 'react';
import { ArrowLeft, Package, Plus, Search, Tag, UtensilsCrossed } from 'lucide-react';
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

  const src = item.demoImage || (item.image && getImageUrl(item.image));

  return (
    <button
      onClick={() => addItem(item, mode)}
      disabled={!item.is_available}
      className={`group relative flex cursor-pointer flex-col rounded-3xl bg-white p-3 text-left shadow-[0_6px_20px_rgba(15,23,42,0.07)] transition-all hover:-translate-y-1 hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${quantity > 0 ? 'ring-2 ring-primary' : ''}`}
    >
      <div className="flex h-28 w-full items-center justify-center">
        {src ? <img src={src} alt="" className="h-full w-full object-contain transition-transform group-hover:scale-105" /> : <UtensilsCrossed size={36} className="text-slate-300" />}
      </div>
      <span className="absolute left-3 top-3"><FoodTypeDot type={item.food_type} /></span>
      <h4 className="mt-2 line-clamp-2 min-h-10 text-sm font-extrabold text-slate-900">{item.item_name}</h4>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-extrabold text-primary">₹{getUnitPrice(item, mode).toFixed(2)}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary font-bold text-primary group-hover:bg-primary group-hover:text-white">
          {quantity > 0 ? quantity : <Plus size={18} />}
        </span>
      </div>
      {!item.is_available && <span className="absolute right-3 top-3 rounded-full bg-danger px-2 py-0.5 text-xs font-bold text-white">Out of stock</span>}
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

  const thumb = (id) => menu.find((m) => m.category_id === id && m.demoImage)?.demoImage;
  const title = categories.find((c) => c.id === activeCategory)?.name || 'Menu';

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-slate-50">
      <nav className="m-3 mr-0 flex w-20 shrink-0 flex-col gap-1.5 overflow-y-auto rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 p-3 shadow-2xl xl:w-56">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl p-2 text-xs font-bold text-white xl:flex-row xl:text-sm ${activeCategory === cat.id ? 'bg-gradient-to-r from-orange-600 to-orange-700 shadow-lg shadow-orange-600/30' : 'hover:bg-white/10'}`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-slate-500">
              {thumb(cat.id) ? <img src={thumb(cat.id)} alt="" className="h-full w-full object-contain" /> : <Tag size={18} />}
            </span>
            <span className="text-center xl:text-left">{cat.name}</span>
          </button>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap items-center gap-3 p-4">
          <button onClick={onBack} aria-label="Back to tables" className="cursor-pointer rounded-full bg-white p-3 shadow-sm"><ArrowLeft size={20} /></button>
          <h2 className="text-2xl text-slate-900">{title}</h2>
          <div className="relative min-w-40 flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="search" placeholder="Search menu item..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <span className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-white">
            {mode === 'takeaway' ? <><Package size={16} /> Takeaway</> : <><UtensilsCrossed size={16} /> Table {selectedTable?.table_no}</>}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-24 pt-1 lg:pb-6">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-4">
            {filtered.map((item) => <MenuItemCard key={item.id} item={item} mode={mode} />)}
          </div>
          {filtered.length === 0 && <div className="py-12 text-center text-slate-500">No items found.</div>}
        </div>
      </div>
    </div>
  );
}
