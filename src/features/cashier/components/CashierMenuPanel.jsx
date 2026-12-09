import { getMenuItemFallbackImage, getMenuItemImage } from '../../../utils/menuItemImage';
import { recordPick, readPref, usePopularItems, writePref } from '../../pos/popularity';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ImageIcon, LayoutList, PackageX, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../../shared/ui/Badge';
import { selectCartCount, selectQuantityOf, useCartStore } from '../../cart/store';
import { useToggleStockout } from '../../menu/hooks';
import { filterMenu, getUnitPrice } from '../../menu/utils';
import FoodTypeMark from '../../pos/components/FoodTypeMark';
import { formatPriceShort, quickAddTarget, rankMenuMatches } from '../../pos/utils';
import { clamp, fitRows, pageCount, useElementSize, useTapToConfirm } from '../kiosk';
import { useCashierStore } from '../store';
import { confirmStockToggle } from './confirmStockToggle';

export const MENU_SEARCH_ID = 'pos-menu-search';

// Kiosk grid: tiles are never smaller than this, and the grid picks the columns/rows that fit the screen.
const TILE_MIN_W = 160;
const TILE_MIN_H = 104;
const TILE_MIN_H_COMPACT = 64;
const GAP = 8;

// Left category rail
const CAT_H = 60;
const CAT_GAP = 6;
const CAT_PAGER_H = 52;

/** "3*12" = 3 of item 12. Everything after the * is the search text. */
const parseSearch = (text) => {
  const m = text.match(/^\s*(\d{1,2})\s*\*\s*(.*)$/);
  return m ? { qty: Math.max(1, parseInt(m[1], 10)), term: m[2] } : { qty: 1, term: text };
};

// ───────────── Navbar button ─────────────

const NAV_TONES = {
  dark: 'bg-slate-900 text-white hover:bg-slate-800',
  light: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  dangerSoft: 'border border-danger/40 bg-white text-danger hover:bg-danger/10',
  primary: 'bg-accent text-slate-900 hover:brightness-95',
  success: 'bg-slate-900 text-white hover:bg-slate-800',
  danger: 'bg-danger text-white hover:brightness-110',
  warning: 'bg-warning text-white hover:brightness-110',
};

function NavButton({ label, Icon, tone = 'light', onClick, disabled, active, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title ?? label}
      aria-pressed={active}
      className={`flex h-12 min-w-0 cursor-pointer select-none items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? 'bg-danger text-white ring-2 ring-danger/30' : NAV_TONES[tone]
      }`}
    >
      <Icon size={20} className="shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

// ───────────── Menu tile (one button) ─────────────

const MenuTile = memo(function MenuTile({ item, mode, active, stockMode, onPick, compact }) {
  const qty = useCartStore(selectQuantityOf(item.id));
  const available = !!item.is_available;
  const photo = compact ? null : getMenuItemImage(item);

  let tone = 'border-slate-200 bg-white hover:border-slate-400';
  if (qty > 0) tone = 'border-accent bg-accent/10';
  if (!available) tone = 'border-slate-200 bg-slate-100 opacity-60';
  if (stockMode) tone = `border-dashed border-danger/60 ${available ? 'bg-white' : 'bg-slate-100'}`;

  return (
    <button
      type="button"
      onClick={() => onPick(item)}
      disabled={!stockMode && !available}
      className={`relative flex min-h-0 min-w-0 cursor-pointer select-none flex-col justify-between overflow-hidden rounded-xl border-2 p-2 text-left transition-colors active:scale-[0.97] disabled:cursor-not-allowed ${tone} ${
        active ? 'z-10 ring-2 ring-slate-900 ring-offset-2' : ''
      }`}
    >
      {photo && <img src={photo} alt={item.item_name} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getMenuItemFallbackImage(item); }} className="absolute inset-0 h-full w-full object-cover" />}
      <div className="relative flex shrink-0 items-center gap-1.5">
        <FoodTypeMark type={item.food_type} size={14} />
        {item.item_code && <span className={`truncate text-xs font-semibold tabular-nums ${photo ? 'rounded bg-white/90 px-1.5 py-0.5 text-slate-600' : 'text-slate-400'}`}>{item.item_code}</span>}
        {photo && <span className="ml-auto rounded-md bg-white px-1.5 py-0.5 text-sm font-bold text-slate-900 shadow-xs">{formatPriceShort(getUnitPrice(item, mode))}</span>}
        {qty > 0 && (
          <span className={`${photo ? '' : 'ml-auto '}flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-slate-900`}>×{qty}</span>
        )}
        {photo && !available && <span className="rounded bg-danger px-1.5 py-0.5 text-xs font-semibold text-white">Out</span>}
      </div>
      {photo ? (
        <div className="relative -mx-2 -mb-2 mt-auto bg-slate-900/90 px-2 py-1.5">
          <p className="line-clamp-2 text-[15px] font-semibold leading-tight text-white">{item.item_name}</p>
          {stockMode && available && <PackageX size={14} className="absolute right-2 top-2 text-red-300" />}
        </div>
      ) : (
        <>
          <p className="min-h-0 flex-1 overflow-hidden py-0.5 text-base font-semibold leading-tight text-slate-900 line-clamp-3">{item.item_name}</p>
          <div className="flex shrink-0 items-center justify-between gap-1">
            <span className="text-base font-bold tabular-nums text-slate-900">{formatPriceShort(getUnitPrice(item, mode))}</span>
            {!available && <span className="rounded bg-danger px-1.5 py-0.5 text-xs font-semibold text-white">Out</span>}
            {stockMode && available && <PackageX size={14} className="text-danger" />}
          </div>
        </>
      )}
    </button>
  );
});

// ───────────── Category rail (left) ─────────────

function CategoryRail({ categories, menu, activeCategory, onSelect }) {
  const [ref, { height }] = useElementSize();
  const [page, setPage] = useState(0);

  const counts = useMemo(() => {
    const byCategory = new Map();
    for (const item of menu) byCategory.set(item.category_id, (byCategory.get(item.category_id) ?? 0) + 1);
    return byCategory;
  }, [menu]);

  const { perPage, fitsAll } = fitRows({ total: categories.length, height, rowHeight: CAT_H, gap: CAT_GAP, pagerHeight: CAT_PAGER_H });
  const pages = pageCount(categories.length, perPage);
  const current = clamp(page, 0, pages - 1);
  const visible = categories.slice(current * perPage, (current + 1) * perPage);

  return (
    <nav ref={ref} className="flex w-28 shrink-0 flex-col gap-1.5 overflow-hidden border-r border-slate-200 bg-white p-2 xl:w-36">
      {height > 0 &&
        visible.map((cat) => {
          const active = activeCategory === cat.id;
          const count = cat.id === 'all' ? menu.length : cat.count ?? counts.get(cat.id) ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              style={{ height: CAT_H }}
              className={`flex shrink-0 cursor-pointer flex-col items-center justify-center rounded-lg border px-1 text-center transition-colors active:scale-95 ${
                active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="line-clamp-2 text-sm font-semibold leading-tight">{cat.name}</span>
              <span className={`text-xs font-medium ${active ? 'text-white/60' : 'text-slate-400'}`}>{count}</span>
            </button>
          );
        })}

      {!fitsAll && (
        <div className="mt-auto flex shrink-0 gap-1.5" style={{ height: CAT_PAGER_H - CAT_GAP }}>
          <button
            type="button"
            aria-label="Previous categories"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronUp size={20} />
          </button>
          <button
            type="button"
            aria-label="Next categories"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronDown size={20} />
          </button>
        </div>
      )}
    </nav>
  );
}

// ───────────── Page bar (under the grid) ─────────────

function PageBar({ page, pages, total, onPage }) {
  return (
    <div className="flex h-16 shrink-0 items-center gap-3 border-t border-slate-200 bg-white px-3">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page === 0}
        className="flex h-12 min-w-28 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ChevronLeft size={20} /> Prev
      </button>

      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1">
        <div className="flex items-center gap-1.5">
          {pages <= 12 ? (
            Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Page ${i + 1}`}
                onClick={() => onPage(i)}
                className={`h-2.5 cursor-pointer rounded-full transition-all ${i === page ? 'w-6 bg-slate-900' : 'w-2.5 bg-slate-300 hover:bg-slate-400'}`}
              />
            ))
          ) : (
            <span className="text-xs font-semibold text-slate-400">…</span>
          )}
        </div>
        <p className="max-w-full truncate text-sm font-semibold text-slate-500">
          Page {page + 1} / {pages} · {total} item{total === 1 ? '' : 's'}
          <span className="ml-2 hidden text-slate-400 2xl:inline">↑↓←→ select · Enter add · 3*12 qty · PgUp/PgDn page · Esc clear</span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pages - 1}
        className="flex h-12 min-w-28 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
      >
        Next <ChevronRight size={20} />
      </button>
    </div>
  );
}

// ───────────── The panel ─────────────

/**
 * `store` is the zustand store that holds mode / activeCategory / searchQuery (the cashier store by default,
 * the server store when the waiter screen reuses this panel). `allowStock` shows the Stock-mode button.
 * `actions` are extra navbar buttons: { id, label, Icon, tone, onClick, title?, hidden? }.
 */
export default function CashierMenuPanel({ menu, categories, selectedTable, onBack, store = useCashierStore, allowStock = true, actions = [], slimNav = false }) {
  const useStore = store;
  const mode = useStore((s) => s.mode);
  const activeCategory = useStore((s) => s.activeCategory);
  const searchQuery = useStore((s) => s.searchQuery);
  const setActiveCategory = useStore((s) => s.setActiveCategory);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const toggleStock = useToggleStockout();
  const [clearArmed, tapClear] = useTapToConfirm();
  const cartCount = useCartStore(selectCartCount);

  const inputRef = useRef(null);
  const [gridRef, { width, height }] = useElementSize();
  const [page, setPage] = useState(0);
  const [focusIdx, setFocusIdx] = useState(-1); // keyboard-highlighted tile (index in `filtered`), -1 = none
  const [stockMode, setStockMode] = useState(false);
  const [compact, setCompact] = useState(() => readPref('pos.menuCompact', '0') === '1');
  const [diet, setDiet] = useState('all'); // all | veg | non_veg
  const popular = usePopularItems(menu);
  const railCategories = useMemo(() => {
    if (popular.length === 0) return categories;
    const [first, ...rest] = categories;
    return [first, { id: 'popular', name: 'Popular', count: popular.length }, ...rest];
  }, [categories, popular.length]);
  const [softKeyboard, setSoftKeyboard] = useState(false); // on-screen keyboard only when the search box is tapped

  const parsed = useMemo(() => parseSearch(searchQuery), [searchQuery]);
  const term = parsed.term.trim();

  // Typing searches the whole menu (best match first); with no text the chosen category is shown.
  const filtered = useMemo(() => {
    const base = term ? rankMenuMatches(menu, term) : activeCategory === 'popular' ? popular : filterMenu(menu, activeCategory, '');
    return diet === 'all' ? base : base.filter((i) => (diet === 'veg' ? i.food_type === 'veg' : i.food_type !== 'veg'));
  }, [menu, activeCategory, term, popular, diet]);

  // Columns/rows that fit the free space: no page scroll, ever.
  const cols = Math.max(2, Math.floor((width + GAP) / (TILE_MIN_W + GAP)));
  const rows = Math.max(1, Math.floor((height + GAP) / ((compact ? TILE_MIN_H_COMPACT : TILE_MIN_H) + GAP)));
  const perPage = cols * rows;
  const pages = pageCount(filtered.length, perPage);
  const current = clamp(page, 0, pages - 1);
  const visible = filtered.slice(current * perPage, (current + 1) * perPage);

  const focusSearch = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    focusSearch();
  }, [focusSearch]);

  // New category / new search text: back to the first page, first match highlighted while searching.
  useEffect(() => {
    setPage(0);
    setFocusIdx(term ? 0 : -1);
  }, [activeCategory, term]);

  // The page follows the highlighted tile.
  useEffect(() => {
    if (focusIdx >= 0 && perPage > 0) setPage(Math.floor(focusIdx / perPage));
  }, [focusIdx, perPage]);

  // Typing anywhere (even after tapping a button) goes to the search box.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if (document.querySelector('[role="dialog"]')) return;
      focusSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusSearch]);

  const addPicked = useCallback(
    (item, qty = 1) => {
      if (!item.is_available) {
        toast.error(`${item.item_name} is out of stock`);
        return false;
      }
      const { addItem } = useCartStore.getState();
      for (let i = 0; i < qty; i += 1) addItem(item, mode);
      recordPick(item.id, qty);
      return true;
    },
    [mode]
  );

  const handlePick = useCallback(
    (item) => {
      if (stockMode) confirmStockToggle(item, (id) => toggleStock.mutate(id));
      else addPicked(item);
      focusSearch();
    },
    [stockMode, addPicked, toggleStock.mutate, focusSearch]
  );

  const goToPage = (next) => {
    setFocusIdx(-1);
    setPage(clamp(next, 0, pages - 1));
  };

  const handleSearchKeyDown = (event) => {
    const last = filtered.length - 1;
    const move = (delta) => {
      event.preventDefault();
      if (last < 0) return;
      setFocusIdx((idx) => (idx < 0 ? current * perPage : clamp(idx + delta, 0, last)));
    };

    switch (event.key) {
      case 'ArrowRight': return move(1);
      case 'ArrowLeft': return move(-1);
      case 'ArrowDown': return move(cols);
      case 'ArrowUp': return move(-cols);
      case 'PageDown':
        event.preventDefault();
        return goToPage(current + 1);
      case 'PageUp':
        event.preventDefault();
        return goToPage(current - 1);
      case 'Escape':
        setSearchQuery('');
        return setFocusIdx(-1);
      case 'Enter': {
        // The highlighted tile wins; otherwise an exact code (or the only match).
        const target = (focusIdx >= 0 ? filtered[focusIdx] : null) ?? quickAddTarget(menu, term);
        if (!target) return undefined;
        if (addPicked(target, parsed.qty)) setSearchQuery('');
        return undefined;
      }
      default:
        return undefined;
    }
  };

  // Tapping the box opens the on-screen keyboard; until then a touch screen keeps it hidden (a physical keyboard still types).
  const handleSearchPointerDown = (event) => {
    if (softKeyboard) return;
    event.preventDefault();
    setSoftKeyboard(true);
    requestAnimationFrame(() => {
      inputRef.current?.blur();
      inputRef.current?.focus();
    });
  };

  // slimNav: the page's dock already has Back / Open Orders and the cart has Clear, so no button row here.
  const navButtons = slimNav ? [] : [
    { id: 'back', label: 'Back', Icon: ArrowLeft, tone: 'light', onClick: onBack },
    ...actions.filter((a) => !a.hidden).map(({ hidden, ...rest }) => ({ ...rest, onClick: () => { rest.onClick(); focusSearch(); } })), // eslint-disable-line no-unused-vars
    ...(allowStock
      ? [{ id: 'stock', label: stockMode ? 'Stock ON' : 'Stock', Icon: PackageX, tone: 'light', active: stockMode, title: 'Tap items to mark them out of stock / back in stock', onClick: () => { setStockMode((on) => !on); focusSearch(); } }]
      : []),
    { id: 'clear', label: clearArmed ? 'Tap again' : 'Clear cart', Icon: Trash2, tone: clearArmed ? 'danger' : 'dangerSoft', disabled: cartCount === 0, onClick: () => { tapClear(() => useCartStore.getState().clear()); focusSearch(); } },
  ];

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-slate-50">
      {/* Navbar: one row of big buttons, then the search box */}
      <div className="shrink-0 space-y-2 border-b border-slate-200 bg-white p-2">
        {navButtons.length > 0 && <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${navButtons.length}, minmax(0, 1fr))` }}>
          {navButtons.map((btn) => <NavButton key={btn.id} {...btn} />)}
        </div>}

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              ref={inputRef}
              id={MENU_SEARCH_ID}
              type="text"
              autoComplete="off"
              spellCheck={false}
              inputMode={softKeyboard ? 'search' : 'none'}
              placeholder="Search name or code…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              onPointerDown={handleSearchPointerDown}
              onBlur={() => setSoftKeyboard(false)}
              className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-24 text-base font-medium outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-accent/30"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {parsed.qty > 1 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-slate-900">×{parsed.qty}</span>}
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    focusSearch();
                  }}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-12 overflow-hidden rounded-lg border border-slate-200 bg-white" role="group" aria-label="Veg filter">
              {[['all', 'All'], ['veg', 'Veg'], ['non_veg', 'Non-veg']].map(([id, label]) => (
                <button key={id} type="button" onClick={() => { setDiet(id); setPage(0); }} className={`cursor-pointer px-3 text-sm font-semibold ${diet === id ? (id === 'veg' ? 'bg-green-600 text-white' : id === 'non_veg' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white') : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
              ))}
            </div>
            <button type="button" aria-label={compact ? 'Show photos' : 'Compact tiles'} title={compact ? 'Show photos' : 'Compact tiles'} onClick={() => { const next = !compact; setCompact(next); writePref('pos.menuCompact', next ? '1' : '0'); setPage(0); }} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg border ${compact ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
              {compact ? <ImageIcon size={20} /> : <LayoutList size={20} />}
            </button>
            {slimNav && actions.filter((a) => !a.hidden).map(({ id, label, Icon, title, onClick }) => (
              <button key={id} type="button" title={title} onClick={() => { onClick(); focusSearch(); }} className="flex h-12 cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 text-base font-semibold text-white active:scale-95">
                <Icon size={18} /> {label}
              </button>
            ))}
            {mode === 'dinein' && selectedTable && <Badge tone="primary" className="px-3.5 py-2.5 text-base">Table {selectedTable.table_no}</Badge>}
            {mode === 'takeaway' && <Badge tone="success" className="px-3.5 py-2.5 text-base">Takeaway</Badge>}
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <CategoryRail categories={railCategories} menu={menu} activeCategory={activeCategory} onSelect={(id) => { setActiveCategory(id); setSearchQuery(''); focusSearch(); }} />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {stockMode && (
            <div className="shrink-0 bg-danger px-3 py-2 text-center text-sm font-semibold text-white">
              Stock mode: tap an item to mark it out of stock or bring it back. Tap "Stock ON" again to return to ordering.
            </div>
          )}

          {/* The grid fills exactly the free space; extra slots stay empty so the layout never jumps. */}
          <div ref={gridRef} className="relative min-h-0 flex-1 overflow-hidden p-2">
            {width > 0 && height > 0 && (
              <div
                className="grid h-full w-full"
                style={{ gap: GAP, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
              >
                {visible.map((item, i) => (
                  <MenuTile key={item.id} item={item} mode={mode} active={current * perPage + i === focusIdx} stockMode={stockMode} onPick={handlePick} compact={compact} />
                ))}
                {Array.from({ length: Math.max(0, perPage - visible.length) }, (_, i) => (
                  <div key={`empty-${i}`} className="rounded-xl border border-dashed border-slate-200" />
                ))}
              </div>
            )}
            {filtered.length === 0 && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 text-center font-semibold text-slate-400">No items found</div>
            )}
          </div>

          <PageBar page={current} pages={pages} total={filtered.length} onPage={goToPage} />
        </div>
      </div>
    </div>
  );
}
