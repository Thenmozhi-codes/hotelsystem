import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Package, Send, ShoppingBag, Trash2, X } from 'lucide-react';
import { selectCartCount, selectCartTotal, useCartStore } from '../../cart/store';
import { CART_ROW_H } from '../../cashier/components/CashierCartLine';
import { clamp, fitRows, pageCount, useElementSize } from '../../cashier/kiosk';
import { useServerStore } from '../store';
import { recordPick, usePopularItems } from '../../pos/popularity';
import AnimatedPrice from './AnimatedPrice';
import CartLine from './CartLine';
import OrderStats from './OrderStats';

const ROW_GAP = 6;
const PAGER_H = 44;

const STATUS_BADGE = {
  preparing: 'bg-amber-100 text-amber-700',
  ready: 'bg-green-100 text-green-700 animate-pulse',
  ordered: 'bg-slate-100 text-slate-500',
};

/** Item already sent to the kitchen: tap the price to override it, X to delete. Same height as a cart row. */
function KitchenRow({ item }) {
  const startPriceEdit = useServerStore((s) => s.startPriceEdit);
  const askDelete = useServerStore((s) => s.askDelete);
  const cancelled = item.status === 'cancelled';

  return (
    <div style={{ height: CART_ROW_H }} className={`flex shrink-0 flex-col justify-between rounded-xl border border-slate-100 bg-white p-1.5 ${cancelled ? 'opacity-40' : ''}`}>
      <div className="flex items-center justify-between gap-2 px-1">
        <p className={`min-w-0 truncate text-[13px] font-semibold leading-[18px] ${cancelled ? 'text-danger line-through' : 'text-slate-700'}`}>
          <span className="mr-1 font-bold text-slate-400">{item.quantity}×</span>
          {item.item_name}
        </p>
        <button
          type="button"
          disabled={cancelled}
          onClick={() => startPriceEdit(item.id, parseFloat(item.unit_price))}
          title="Tap to override price"
          className="shrink-0 cursor-pointer text-[13px] font-bold leading-[18px] text-slate-600 tabular-nums hover:text-primary disabled:pointer-events-none"
        >
          ₹{parseFloat(item.total_price).toFixed(2)}
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[item.status] || 'bg-blue-100 text-blue-700'}`}>{item.status}</span>
          {item.special_instructions && <span className="truncate text-[11px] italic text-danger/80">* {item.special_instructions}</span>}
        </div>
        {!cancelled && (
          <button
            type="button"
            onClick={() => askDelete(item.id)}
            title="Delete item"
            aria-label="Delete item"
            className="flex h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-red-400 transition hover:bg-red-50 hover:text-red-600 active:scale-95"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * The waiter's order, kiosk style: a fixed-width column beside the menu. Rows are paged with ▲ ▼ buttons
 * instead of scrolling; kitchen items come first, the new items last.
 */
export default function CartPanel({ menu, existingOrder, selectedTable, canPlace, isPlacing, onPlace }) {
  const mode = useServerStore((s) => s.mode);
  const popularItems = usePopularItems(menu, 6);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);
  const clear = useCartStore((s) => s.clear);

  const [listRef, { height }] = useElementSize();
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const kitchen = (existingOrder?.items ?? []).map((item) => ({ key: `kitchen-${item.id}`, kitchen: true, item }));
    return [...kitchen, ...items.map((item) => ({ key: item.line_id, kitchen: false, item }))];
  }, [existingOrder, items]);

  const { perPage, fitsAll } = fitRows({ total: rows.length, height, rowHeight: CART_ROW_H, gap: ROW_GAP, pagerHeight: PAGER_H });
  const pages = pageCount(rows.length, perPage);
  const current = clamp(page, 0, pages - 1);
  const visible = rows.slice(current * perPage, (current + 1) * perPage);

  // Adding an item jumps to the last page so it is always in view.
  useEffect(() => {
    setPage(Number.MAX_SAFE_INTEGER);
  }, [items.length, perPage]);

  return (
    <aside className="flex h-full w-[clamp(290px,32vw,400px)] shrink-0 flex-col border-l border-slate-200 bg-white">
      <div className="shrink-0 bg-slate-900 px-4 py-3 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="flex items-center gap-2 whitespace-nowrap text-lg font-bold">
            <ShoppingBag size={18} className="text-primary" /> Order
          </h2>
          {mode === 'takeaway' && (
            <span className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-800/50 px-3 py-1 text-sm font-bold text-emerald-300">
              <Package size={12} /> Takeaway
            </span>
          )}
        </div>
        {(selectedTable || existingOrder) && <p className="mt-1 truncate text-sm font-bold text-white">{selectedTable ? `Table ${selectedTable.table_no}` : 'Takeaway'}{existingOrder && <span className="font-semibold text-slate-400"> · #{existingOrder.order_number}</span>}</p>}
        <OrderStats order={existingOrder} />
      </div>

      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden bg-slate-50 p-2">
        {height > 0 && rows.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center text-slate-400">
            <ShoppingBag size={40} className="mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-500">Cart is empty</p>
            <p className="mt-1 text-xs">Tap items to add</p>
            {popularItems.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {popularItems.map((item) => (
                  <button key={item.id} type="button" onClick={() => { useCartStore.getState().addItem(item, mode); recordPick(item.id); }} className="h-12 cursor-pointer rounded-full border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 shadow-sm active:scale-95">
                    + {item.item_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {height > 0 && visible.map((row) => (row.kitchen ? <KitchenRow key={row.key} item={row.item} /> : <CartLine key={row.key} item={row.item} />))}

        {!fitsAll && (
          <div className="mt-auto flex shrink-0 items-center gap-1.5" style={{ height: PAGER_H - ROW_GAP }}>
            <button
              type="button"
              aria-label="Previous items"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
              className="flex h-full flex-1 cursor-pointer items-center justify-center rounded-xl bg-slate-900 text-white transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronUp size={20} />
            </button>
            <span className="w-14 text-center text-xs font-bold text-slate-500">{current + 1} / {pages}</span>
            <button
              type="button"
              aria-label="Next items"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
              className="flex h-full flex-1 cursor-pointer items-center justify-center rounded-xl bg-slate-900 text-white transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronDown size={20} />
            </button>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-2 border-t border-slate-200 bg-white p-3">
        <div className="flex items-end justify-between">
          <span className="text-sm font-medium text-slate-500">New Total</span>
          <span className="text-3xl font-bold text-primary"><AnimatedPrice value={total} /></span>
        </div>
        <div className="flex gap-2">
          {count > 0 && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear cart"
              title="Clear cart"
              className="flex h-14 shrink-0 gap-1 px-4 text-sm font-bold cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-danger transition active:scale-95"
            >
              <Trash2 size={18} /> Clear
            </button>
          )}
          <button
            type="button"
            disabled={!canPlace || isPlacing || count === 0}
            onClick={onPlace}
            className="flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary text-base font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          >
            {isPlacing ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Sending...
              </>
            ) : (
              <>
                <Send size={20} /> {existingOrder ? 'Send to Kitchen' : 'Place Order & Send KOT'}
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
