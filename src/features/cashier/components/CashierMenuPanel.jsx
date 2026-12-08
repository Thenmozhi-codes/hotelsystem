import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Command, Search } from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../../shared/ui/Badge';
import { useCartStore } from '../../cart/store';
import { useToggleStockout } from '../../menu/hooks';
import { filterMenu } from '../../menu/utils';
import MenuItemCard from '../../pos/components/MenuItemCard';
import { quickAddTarget } from '../../pos/utils';
import { useCashierStore } from '../store';
import { confirmStockToggle } from './confirmStockToggle';

export const MENU_SEARCH_ID = 'pos-menu-search';

export default function CashierMenuPanel({ menu, categories, selectedTable, onBack, onOpenPalette }) {
  const mode = useCashierStore((s) => s.mode);
  const activeCategory = useCashierStore((s) => s.activeCategory);
  const searchQuery = useCashierStore((s) => s.searchQuery);
  const setActiveCategory = useCashierStore((s) => s.setActiveCategory);
  const setSearchQuery = useCashierStore((s) => s.setSearchQuery);
  const toggleStock = useToggleStockout();

  const filtered = useMemo(() => filterMenu(menu, activeCategory, searchQuery), [menu, activeCategory, searchQuery]);
  const counts = useMemo(() => {
    const byCategory = new Map();
    for (const item of menu) byCategory.set(item.category_id, (byCategory.get(item.category_id) ?? 0) + 1);
    return byCategory;
  }, [menu]);

  // stable reference so memoized cards don't re-render when the page does
  const onToggleStock = useMemo(
    () => (item) => confirmStockToggle(item, (id) => toggleStock.mutate(id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toggleStock.mutate]
  );

  // Enter adds an exact item code (or the only match); Esc clears the box.
  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      setSearchQuery('');
      event.currentTarget.blur();
    } else if (event.key === 'Enter') {
      const target = quickAddTarget(menu, searchQuery);
      if (!target) return;
      if (!target.is_available) {
        toast.error(`${target.item_name} is out of stock`);
        return;
      }
      useCartStore.getState().addItem(target, mode);
      setSearchQuery('');
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-50">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white p-3 sm:p-4">
        <button
          type="button"
          onClick={onBack}
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-slate-100 p-2.5 font-medium text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 sm:px-4"
        >
          <ArrowLeft size={20} /> <span className="hidden sm:inline">Back</span>
        </button>

        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            id={MENU_SEARCH_ID}
            type="search"
            placeholder="Search or type item code…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="w-full rounded-xl border border-transparent bg-slate-100 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-400 lg:block">/</kbd>
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          title="Quick add (Ctrl+K)"
          className="hidden shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 shadow-xs transition-colors hover:bg-slate-50 sm:flex"
        >
          <Command size={15} /> Quick add <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 text-[11px] text-slate-400 lg:inline">Ctrl K</kbd>
        </button>

        <div className="ml-auto shrink-0">
          {mode === 'dinein' && selectedTable && <Badge tone="primary" className="px-3 py-1.5 text-sm">Table {selectedTable.table_no}</Badge>}
          {mode === 'takeaway' && <Badge tone="success" className="px-3 py-1.5 text-sm">Takeaway</Badge>}
        </div>
      </div>

      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-3 sm:px-4">
        {categories.map((cat) => {
          const active = activeCategory === cat.id;
          const count = cat.id === 'all' ? menu.length : counts.get(cat.id) ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                active ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="menu-category-pill"
                  className="absolute inset-0 rounded-xl bg-slate-900 shadow-md"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">{cat.name}</span>
              <span className={`relative rounded-full px-1.5 text-[11px] ${active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5">
          {filtered.map((item) => (
            <MenuItemCard key={item.id} item={item} mode={mode} onToggleStock={onToggleStock} />
          ))}
        </div>
        {filtered.length === 0 && <div className="py-16 text-center text-slate-400">No items found</div>}
      </div>
    </div>
  );
}
