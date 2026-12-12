import { tokenOf } from '../../../shared/lib/takeawayToken';
import { useEffect, useMemo, useRef } from 'react';
import { Banknote, Package, Send, ShoppingBag, Trash2 } from 'lucide-react';
import { selectCartCount, selectCartTotal, useCartStore } from '../../cart/store';
import { useServerStore } from '../store';
import AnimatedPrice from './AnimatedPrice';
import CartLine, { SERVER_ROW_H } from './CartLine';
import OrderStats from './OrderStats';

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
    <div style={{ height: SERVER_ROW_H }} className={`flex shrink-0 flex-col justify-center gap-1 rounded-xl border border-slate-100 bg-white p-1.5 ${cancelled ? 'opacity-40' : ''}`}>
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
 * The waiter's order, kiosk style: a fixed-width column beside the menu. One row per item; the list
 * scrolls (no pages). Kitchen items come first, the new items last.
 */
export default function CartPanel({ existingOrder, selectedTable, canPlace, isPlacing, onPlace, canPay = false, onPay }) {
  const mode = useServerStore((s) => s.mode);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);
  const clear = useCartStore((s) => s.clear);

  const listRef = useRef(null);

  const rows = useMemo(() => {
    const kitchen = (existingOrder?.items ?? []).map((item) => ({ key: `kitchen-${item.id}`, kitchen: true, item }));
    return [...kitchen, ...items.map((item) => ({ key: item.line_id, kitchen: false, item }))];
  }, [existingOrder, items]);

  // Adding an item scrolls to the bottom so it is always in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [items.length]);

  return (
    <aside className="flex h-full w-[clamp(330px,34vw,440px)] shrink-0 flex-col border-l border-slate-200 bg-white">
      <div className="shrink-0 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <h2 className="flex items-center gap-2 whitespace-nowrap text-lg font-bold">
            <ShoppingBag size={18} className="text-primary" /> Order
          </h2>
          {(selectedTable || existingOrder) && mode !== 'takeaway' && (
            <span className="ml-auto truncate rounded-lg bg-white/10 px-3 py-1 text-base font-bold text-white">
              {selectedTable ? `Table ${selectedTable.table_no}` : 'Table'}{existingOrder && <span className="font-semibold text-slate-300"> · #{existingOrder.order_number}</span>}
            </span>
          )}
          {mode === 'takeaway' && (
            <span className="ml-auto flex items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-800/50 px-3 py-1 text-sm font-bold text-emerald-300">
              <Package size={12} /> Takeaway {tokenOf(existingOrder)}
            </span>
          )}
        </div>
        <OrderStats order={existingOrder} />
      </div>

      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto bg-slate-50 p-2 [scrollbar-width:thin]">
        {rows.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center text-slate-400">
            <ShoppingBag size={40} className="mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-500">Cart is empty</p>
            <p className="mt-1 text-xs">Tap items to add</p>
          </div>
        )}

        {rows.map((row) => (row.kitchen ? <KitchenRow key={row.key} item={row.item} /> : <CartLine key={row.key} item={row.item} />))}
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
        {/* Cashier only: straight to payment. New items in the cart are sent to the kitchen first, then the bill opens. */}
        {canPay && (
          <button
            type="button"
            disabled={!canPlace || isPlacing || (count === 0 && !(existingOrder?.items ?? []).some((i) => i.status !== 'cancelled'))}
            onClick={onPay}
            className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white text-base font-bold text-slate-900 transition active:scale-[0.98] active:bg-slate-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300 disabled:active:scale-100"
          >
            <Banknote size={22} /> Payment
          </button>
        )}
      </div>
    </aside>
  );
}