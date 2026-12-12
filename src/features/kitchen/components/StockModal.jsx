import { useMemo, useState } from 'react';
import { ChefHat, Search, X } from 'lucide-react';
import { getImageUrl } from '../../../utils/imageUrl';
import Sheet from '../../../shared/ui/touch/Sheet';
import { useKitchenStore } from '../store';
import { useToggleStockout } from '../../menu/hooks';
import { useKitchenMenu } from '../hooks';

const CHIP = 'flex h-[var(--tap)] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border-2 px-4 text-base font-semibold transition-colors';

/** One dish. The big button at the bottom is the only thing that changes stock, so a brush with a thumb does nothing. */
function StockItemCard({ item, onToggle }) {
  const out = !item.is_available;
  return (
    <div className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-white ${out ? 'border-danger/40' : 'border-slate-200'}`}>
      <div className="relative h-24 w-full shrink-0 bg-slate-100 sm:h-28">
        {item.image ? (
          <img src={getImageUrl(item.image)} alt="" className={`h-full w-full object-cover ${out ? 'opacity-50 grayscale' : ''}`} />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300"><ChefHat size={36} /></div>
        )}
        {out && (
          <span className="absolute left-2 top-2 rounded-lg bg-danger px-2.5 py-1 text-sm font-semibold text-white">Out of stock</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="flex-1">
          <h4 className="line-clamp-2 text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] font-semibold leading-tight text-slate-900">{item.item_name}</h4>
          <p className="mt-1 text-sm text-slate-500">{item.item_code}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggle(item.id)}
          className={`h-[var(--tap)] w-full cursor-pointer rounded-xl text-base font-semibold transition-[filter,transform] active:scale-[0.97] ${out ? 'bg-success text-white active:brightness-90' : 'border-2 border-danger/40 bg-danger/5 text-danger active:bg-danger/15'}`}
        >
          {out ? 'Back in stock' : 'Out of stock'}
        </button>
      </div>
    </div>
  );
}

export default function StockModal() {
  const open = useKitchenStore((s) => s.stockModalOpen);
  const search = useKitchenStore((s) => s.stockSearch);
  const setSearch = useKitchenStore((s) => s.setStockSearch);
  const close = useKitchenStore((s) => s.closeStockModal);
  const [filter, setFilter] = useState('all'); // 'all' | 'out' | a category name

  const { data: menu = [], isPending, isError, refetch } = useKitchenMenu(open);
  const toggle = useToggleStockout();

  const outCount = useMemo(() => menu.filter((i) => !i.is_available).length, [menu]);
  const categories = useMemo(() => [...new Set(menu.map((i) => i.category_name).filter(Boolean))], [menu]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((i) => {
      if (filter === 'out' && i.is_available) return false;
      if (filter !== 'all' && filter !== 'out' && i.category_name !== filter) return false;
      return !q || i.item_name.toLowerCase().includes(q) || i.item_code.toLowerCase().includes(q);
    });
  }, [menu, search, filter]);

  if (!open) return null;

  const chip = (key, label, extra = null) => (
    <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
      className={`${CHIP} ${filter === key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'}`}>
      {label}{extra}
    </button>
  );

  return (
    <Sheet title="Manage stock" description="Tap a dish to mark it out of stock. Servers see it at once." size="xl" tall onClose={close}>
      <div className="sticky top-0 z-10 -mx-5 space-y-3 bg-white px-5 pb-3">
        <label className="flex h-[var(--tap)] items-center gap-2.5 rounded-xl border-2 border-slate-300 bg-slate-50 px-4 focus-within:border-slate-900">
          <Search size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            enterKeyHint="search"
            placeholder="Search by name or code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 active:bg-slate-300"><X size={18} /></button>
          )}
        </label>
        <div className="flex gap-2 overflow-x-auto overscroll-x-contain pb-1">
          {chip('all', 'All')}
          {chip('out', 'Out of stock', <span className={`flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-sm tabular-nums ${filter === 'out' ? 'bg-white/20' : 'bg-danger/10 text-danger'}`}>{outCount}</span>)}
          {categories.map((c) => chip(c, c))}
        </div>
      </div>

      {isPending ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-slate-900" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center text-lg text-slate-600">
          Couldn't load the menu.
          <button type="button" onClick={() => refetch()} className="h-[var(--tap)] rounded-xl bg-accent px-6 text-base font-semibold text-slate-900 active:brightness-95">Try again</button>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3 pb-2">
          {filtered.map((item) => <StockItemCard key={item.id} item={item} onToggle={toggle.mutate} />)}
          {filtered.length === 0 && (
            <p className="col-span-full py-12 text-center text-lg font-medium text-slate-500">{filter === 'out' && !search ? 'Everything is in stock.' : 'No dishes match.'}</p>
          )}
        </div>
      )}
    </Sheet>
  );
}
