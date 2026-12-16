import { getMenuItemFallbackImage, getMenuItemImage } from '../../../utils/menuItemImage';
import { recordPick, readPref, usePopularItems, writePref } from '../../pos/popularity';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ImageIcon, Keyboard, LayoutList, PackageX, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import Badge from '../../../shared/ui/Badge';
import { selectCartCount, selectQuantityOf, useCartStore } from '../../cart/store';
import { useToggleStockout } from '../../menu/hooks';
import { filterMenu, getUnitPrice } from '../../menu/utils';
import FoodTypeMark from '../../pos/components/FoodTypeMark';
import { formatPriceShort, quickAddTarget, rankMenuMatches } from '../../pos/utils';
import { clamp, useElementSize, useTapToConfirm } from '../kiosk';
import { useIsMobile } from '../../../shared/hooks/useMedia';
import { useCashierStore } from '../store';
import { confirmStockToggle } from './confirmStockToggle';

export const MENU_SEARCH_ID = 'pos-menu-search';

// Kiosk grid: tiles are never smaller than this, and the grid picks the columns/rows that fit the screen.
const TILE_MIN_W = 160;
const TILE_MIN_H = 104;
const TILE_MIN_H_COMPACT = 64;
const GAP = 8;

/**
 * Quick add without a popup: show ALL items in the tile grid, clear the search and put the cursor in the search box,
 * so a code like "12" or "3*12" can be typed straight away. `store` is the cashier or server store.
 */
export function quickAddMode(store) {
  const state = store.getState();
  state.setActiveCategory('all');
  state.setSearchQuery('');
  document.getElementById(MENU_SEARCH_ID)?.focus();
}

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

const MenuTile = memo(function MenuTile({ item, idx, mode, active, stockMode, onPick, compact }) {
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
      data-tile-idx={idx}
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
  const counts = useMemo(() => {
    const byCategory = new Map();
    for (const item of menu) byCategory.set(item.category_id, (byCategory.get(item.category_id) ?? 0) + 1);
    return byCategory;
  }, [menu]);

  return (
    <nav className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-slate-200 bg-white p-2 [scrollbar-width:none] md:w-28 md:flex-col md:overflow-y-auto md:overflow-x-hidden md:border-b-0 md:border-r xl:w-36">
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        const count = cat.id === 'all' ? menu.length : cat.count ?? counts.get(cat.id) ?? 0;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={`flex h-10 shrink-0 cursor-pointer flex-row items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-center transition-colors active:scale-95 md:h-15 md:flex-col md:gap-0 md:whitespace-normal md:rounded-lg md:px-1 ${
              active ? 'border-slate-900 bg-slate-900 text-white shadow-md md:shadow-none' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="text-sm font-semibold leading-tight md:line-clamp-2">{cat.name}</span>
            <span className={`text-xs font-medium ${active ? 'text-white/60' : 'text-slate-400'}`}>{count}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ───────────── The panel ─────────────

/**
 * `store` is the zustand store that holds mode / activeCategory / searchQuery (the cashier store by default,
 * the server store when the waiter screen reuses this panel). `allowStock` shows the Stock-mode button.
 * `actions` are extra navbar buttons: { id, label, Icon, tone, onClick, title?, hidden? }.
 */
export default function CashierMenuPanel({ footer, menu, categories, selectedTable, onBack, store = useCashierStore, allowStock = true, actions = [], slimNav = false, showBack = false, overlay = null, onCloseOverlay }) {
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
  const scrollRef = useRef(null);
  const [focusIdx, setFocusIdx] = useState(-1); // keyboard-highlighted tile (index in `filtered`), -1 = none
  const [stockMode, setStockMode] = useState(false);
  const [compactPref, setCompact] = useState(() => readPref('pos.menuCompact', '0') === '1');
  const compact = slimNav ? false : compactPref; // the waiter screen always shows photos (no toggle)
  const [diet, setDiet] = useState('all'); // all | veg | non_veg
  const popular = usePopularItems(menu);
  const railCategories = useMemo(() => {
    if (popular.length === 0) return categories;
    const [first, ...rest] = categories;
    return [first, { id: 'popular', name: 'Popular', count: popular.length }, ...rest];
  }, [categories, popular.length]);
  const [softKeyboard, setSoftKeyboard] = useState(false); // app keyboard is device-independent
  const mobile = useIsMobile(); // phones use their own keyboard, so the on-screen one is off

  const parsed = useMemo(() => parseSearch(searchQuery), [searchQuery]);
  const term = parsed.term.trim();

  // Typing searches the whole menu (best match first); with no text the chosen category is shown.
  const filtered = useMemo(() => {
    const base = term ? rankMenuMatches(menu, term) : activeCategory === 'popular' ? popular : filterMenu(menu, activeCategory, '');
    return diet === 'all' ? base : base.filter((i) => (diet === 'veg' ? i.food_type === 'veg' : i.food_type !== 'veg'));
  }, [menu, activeCategory, term, popular, diet]);

  // No pages: every item is shown and the grid scrolls. Columns fit the width; the tile height is what a screenful
  // of whole rows gives, so tiles keep their size and the last row never gets cut in half when the grid is at the top.
  const availW = Math.max(0, width - 16);
  const availH = Math.max(0, height - 16);
  const cols = Math.max(2, Math.floor((availW + GAP) / (TILE_MIN_W + GAP)));
  const minH = compact ? TILE_MIN_H_COMPACT : TILE_MIN_H;
  const rowsFit = Math.max(1, Math.floor((availH + GAP) / (minH + GAP)));
  const tileH = Math.max(minH, Math.floor((availH - GAP * (rowsFit - 1)) / rowsFit));

  // PCs and kiosks keep the cursor in the search box so typing / scanning works anywhere.
  // On a phone that would pop the keyboard open on entering the screen and after every item tap, so it stays off there.
  const focusSearch = useCallback(() => { if (!mobile) inputRef.current?.focus({ preventScroll: true }); }, [mobile]);

  useEffect(() => {
    focusSearch();
  }, [focusSearch]);

  // New category / new search text: back to the first page, first match highlighted while searching.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setFocusIdx(term ? 0 : -1);
  }, [activeCategory, term]);

  // The grid scrolls to keep the highlighted tile in view.
  useEffect(() => {
    if (focusIdx < 0) return;
    scrollRef.current?.querySelector(`[data-tile-idx="${focusIdx}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [focusIdx]);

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

  // PgUp / PgDn scroll the grid by one screenful.
  const scrollScreen = (direction) => {
    setFocusIdx(-1);
    scrollRef.current?.scrollBy({ top: direction * Math.max(120, availH - 40), behavior: 'smooth' });
  };

  const handleSearchKeyDown = (event) => {
    const last = filtered.length - 1;
    const firstVisibleIndex = () => Math.min(Math.max(0, last), Math.floor((scrollRef.current?.scrollTop ?? 0) / (tileH + GAP)) * cols);
    const move = (delta) => {
      event.preventDefault();
      if (last < 0) return;
      setFocusIdx((idx) => (idx < 0 ? firstVisibleIndex() : clamp(idx + delta, 0, last)));
    };

    switch (event.key) {
      case 'ArrowRight': return move(1);
      case 'ArrowLeft': return move(-1);
      case 'ArrowDown': return move(cols);
      case 'ArrowUp': return move(-cols);
      case 'PageDown':
        event.preventDefault();
        return scrollScreen(1);
      case 'PageUp':
        event.preventDefault();
        return scrollScreen(-1);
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

  // The app keyboard is rendered in the page, so it works consistently on touch screens, desktops and kiosks.
  const handleSearchPointerDown = () => {
    if (mobile) return;
    setSoftKeyboard(true);
    inputRef.current?.focus({ preventScroll: true });
  };

  const pressVirtualKey = (key) => {
    const input = inputRef.current;
    if (key === 'Enter') {
      const target = (focusIdx >= 0 ? filtered[focusIdx] : null) ?? quickAddTarget(menu, term);
      if (target && addPicked(target, parsed.qty)) setSearchQuery('');
    } else if (key === 'Backspace') {
      setSearchQuery(searchQuery.slice(0, -1));
    } else if (key === 'Space') {
      setSearchQuery(`${searchQuery} `);
    } else {
      setSearchQuery(`${searchQuery}${key}`);
    }
    requestAnimationFrame(() => input?.focus({ preventScroll: true }));
  };

  const keyboardRows = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Space','Z','X','C','V','B','N','M','Backspace'],
  ];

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 basis-full md:basis-0 md:flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              ref={inputRef}
              id={MENU_SEARCH_ID}
              type="text"
              autoComplete="off"
              spellCheck={false}
              inputMode={mobile ? 'search' : 'none'}
              placeholder="Search name or code…"
              value={searchQuery}
              onChange={(e) => { onCloseOverlay?.(); setSearchQuery(e.target.value); }}
              onKeyDown={handleSearchKeyDown}
              onPointerDown={handleSearchPointerDown}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-24 md:h-12 md:rounded-lg md:pr-28 text-base font-medium outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-accent/30"
            />
            <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {parsed.qty > 1 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-slate-900">×{parsed.qty}</span>}
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    focusSearch();
                  }}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                aria-label={softKeyboard ? 'Hide on-screen keyboard' : 'Show on-screen keyboard'}
                aria-pressed={softKeyboard}
                title="On-screen keyboard"
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => { setSoftKeyboard((shown) => !shown); inputRef.current?.focus({ preventScroll: true }); }}
                className={`hidden h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-colors md:flex ${softKeyboard ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-100'}`}
              >
                <Keyboard size={21} />
              </button>
            </div>
          </div>

          <div className="flex w-full shrink-0 items-center gap-2 md:w-auto">
            <div className="flex h-10 flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white md:h-12 md:flex-none md:rounded-lg" role="group" aria-label="Veg filter">
              {[['all', 'All'], ['veg', 'Veg'], ['non_veg', 'Non-veg']].map(([id, label]) => (
                <button key={id} type="button" onClick={() => setDiet(id)} className={`flex-1 cursor-pointer px-3 text-sm font-semibold ${diet === id ? (id === 'veg' ? 'bg-green-600 text-white' : id === 'non_veg' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white') : 'text-slate-600 hover:bg-slate-50'}`}>{label}</button>
              ))}
            </div>
            {!slimNav && <button type="button" aria-label={compact ? 'Show photos' : 'Compact tiles'} title={compact ? 'Show photos' : 'Compact tiles'} onClick={() => { const next = !compact; setCompact(next); writePref('pos.menuCompact', next ? '1' : '0'); }} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg border ${compact ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
              {compact ? <ImageIcon size={20} /> : <LayoutList size={20} />}
            </button>}
            {slimNav && showBack && (
              <button type="button" onClick={onBack} className="flex h-12 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-base font-semibold text-slate-700 active:scale-95">
                <ArrowLeft size={18} /> Back
              </button>
            )}
            {slimNav && allowStock && (
              <button type="button" aria-pressed={stockMode} title="Tap items to mark them out of stock / back in stock" onClick={() => { setStockMode((on) => !on); focusSearch(); }} className={`flex h-12 cursor-pointer items-center gap-2 rounded-lg border px-4 text-base font-semibold active:scale-95 ${stockMode ? 'border-danger bg-danger text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                <PackageX size={18} /> {stockMode ? 'Stock ON' : 'Stock'}
              </button>
            )}
            {slimNav && actions.filter((a) => !a.hidden).map(({ id, label, Icon, title, onClick }) => (
              <button key={id} type="button" title={title} onClick={() => { onClick(); focusSearch(); }} className="hidden h-12 cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 text-base font-semibold text-white active:scale-95 md:flex">
                <Icon size={18} /> {label}
              </button>
            ))}
            {!slimNav && mode === 'dinein' && selectedTable && <Badge tone="primary" className="px-3.5 py-2.5 text-base">Table {selectedTable.table_no}</Badge>}
            {!slimNav && mode === 'takeaway' && <Badge tone="success" className="px-3.5 py-2.5 text-base">Takeaway</Badge>}
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <CategoryRail categories={railCategories} menu={menu} activeCategory={activeCategory} onSelect={(id) => { onCloseOverlay?.(); setActiveCategory(id); setSearchQuery(''); focusSearch(); }} />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {stockMode && (
            <div className="shrink-0 bg-danger px-3 py-2 text-center text-sm font-semibold text-white">
              Stock mode: tap an item to mark it out of stock or bring it back. Tap "Stock ON" again to return to ordering.
            </div>
          )}

          {/* All items, one scrolling grid (no pages). */}
          <div ref={gridRef} className="relative min-h-0 flex-1 overflow-hidden">
            <div ref={scrollRef} className="h-full overflow-y-auto p-2 [scrollbar-width:thin]">
              {width > 0 && height > 0 && (
                <div className="grid" style={{ gap: GAP, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: `${tileH}px` }}>
                  {filtered.map((item, i) => (
                    <MenuTile key={item.id} idx={i} item={item} mode={mode} active={i === focusIdx} stockMode={stockMode} onPick={handlePick} compact={compact} />
                  ))}
                </div>
              )}
            </div>
            {filtered.length === 0 && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 text-center font-semibold text-slate-400">No items found</div>
            )}
            {overlay?.({ cols, tileH })}
          </div>
          {footer}
          {softKeyboard && (
            <div className="z-20 shrink-0 border-t border-slate-300 bg-slate-200 p-2 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] sm:p-3" role="group" aria-label="On-screen search keyboard">
              <div className="mx-auto flex w-full max-w-4xl flex-col gap-1.5 sm:gap-2">
                {keyboardRows.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex justify-center gap-1 sm:gap-1.5">
                    {row.map((key) => {
                      const wide = key === 'Space' || key === 'Backspace';
                      return <button key={key} type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => pressVirtualKey(key)} className={`h-10 min-w-0 flex-1 rounded-md border border-slate-500/50 bg-slate-800 text-sm font-bold text-white shadow-[0_2px_0_rgba(15,23,42,0.35)] transition active:translate-y-0.5 active:shadow-none sm:h-12 sm:text-base ${wide ? 'max-w-[24%] bg-slate-700 text-xs sm:text-sm' : 'max-w-[10%]'}`}>
                        {key === 'Space' ? 'SPACE' : key === 'Backspace' ? '⌫' : key}
                      </button>;
                    })}
                  </div>
                ))}
                <div className="flex justify-center gap-1.5">
                  <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => setSearchQuery('')} className="h-9 rounded-md border border-slate-500/50 bg-slate-700 px-5 text-xs font-bold text-white sm:h-10">CLEAR</button>
                  <button type="button" onPointerDown={(event) => event.preventDefault()} onClick={() => pressVirtualKey('Enter')} className="h-9 rounded-md bg-accent px-8 text-xs font-extrabold text-slate-950 shadow-[0_2px_0_rgba(15,23,42,0.25)] sm:h-10">SEARCH / ENTER ↵</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}