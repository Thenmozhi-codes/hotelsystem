import { useEffect, useMemo, useRef } from 'react';
import { Send, ShoppingBag, Trash2 } from 'lucide-react';
import Badge from '../../../shared/ui/Badge';
import Button from '../../../shared/ui/Button';
import { selectCartCount, selectCartTotal, useCartStore } from '../../cart/store';
import AnimatedNumber from '../../pos/components/AnimatedNumber';
import { useTapToConfirm } from '../kiosk';
import { useCashierStore } from '../store';
import CashierCartLine, { CART_ROW_H } from './CashierCartLine';

const STATUS_TONE = { preparing: 'warning', ready: 'success' };

/** Already sent to the kitchen: read-only, same height as a cart row. */
function SentRow({ item }) {
  return (
    <div style={{ height: CART_ROW_H }} className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5">
      <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-400">{item.quantity}×</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-600">{item.item_name}</p>
        {item.special_instructions && <p className="truncate text-xs italic text-st-occupied">Note: {item.special_instructions}</p>}
      </div>
      <Badge tone={STATUS_TONE[item.status] ?? 'neutral'} className={`capitalize ${item.status === 'ready' ? 'animate-pulse' : ''}`}>
        {item.status}
      </Badge>
      <span className="shrink-0 text-sm font-semibold text-slate-500 tabular-nums">₹{parseFloat(item.total_price).toFixed(0)}</span>
    </div>
  );
}

/**
 * The order being built, kiosk style: one row per item, the list scrolls (no pages).
 * Fills its parent (the page decides the width).
 */
export default function CashierCartPanel({ existingOrder, selectedTable, canPlace, isPlacing, onPlace }) {
  const mode = useCashierStore((s) => s.mode);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);
  const clear = useCartStore((s) => s.clear);
  const [clearArmed, tapClear] = useTapToConfirm();
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const listRef = useRef(null);

  // Sent rows first (greyed), then the new ones, so the newest items are on the last page.
  const rows = useMemo(() => {
    const sent = (existingOrder?.items ?? []).filter((i) => i.status !== 'cancelled').map((item) => ({ key: `sent-${item.id}`, sent: true, item }));
    return [...sent, ...items.map((item) => ({ key: item.line_id, sent: false, item }))];
  }, [existingOrder, items]);

  // Adding an item scrolls to the bottom so it is always in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [items.length]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="shrink-0 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShoppingBag size={18} className="text-accent" />
            {mode === 'dinein' && selectedTable ? `Table ${selectedTable.table_no}` : 'Takeaway'}
          </h2>
          {count > 0 && (
            <span className="rounded-md bg-accent px-2.5 py-0.5 text-sm font-bold text-slate-900">
              {totalQty} item{totalQty === 1 ? '' : 's'}
            </span>
          )}
        </div>
        {existingOrder && <p className="mt-0.5 text-sm text-slate-300">Adding to order #{existingOrder.order_number}</p>}
      </div>

      <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto bg-slate-50 p-2 [scrollbar-width:thin]">
        {rows.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center px-4 text-center text-slate-400">
            <ShoppingBag size={40} className="mb-2 text-slate-300" />
            <p className="text-sm font-semibold text-slate-500">Cart is empty</p>
            <p className="mt-1 text-sm">Tap an item, or type its code and press Enter.</p>
          </div>
        )}

        {rows.map((row) => (row.sent ? <SentRow key={row.key} item={row.item} /> : <CashierCartLine key={row.key} item={row.item} />))}
      </div>

      <div className="shrink-0 space-y-2 border-t border-slate-200 bg-white p-3">
        <div className="flex items-end justify-between">
          <span className="text-base font-medium text-slate-500">New items total</span>
          <AnimatedNumber value={total} className="text-3xl font-bold tabular-nums text-slate-900" />
        </div>
        <div className="flex gap-2">
          {count > 0 && (
            <Button
              variant="secondary"
              size="lg"
              className={`h-14 shrink-0 ${clearArmed ? '!border-danger !bg-danger !px-4 !text-white' : 'w-14 !px-0'}`}
              onClick={() => tapClear(clear)}
              aria-label="Clear new items"
              title="Clear new items"
            >
              <Trash2 size={20} className={clearArmed ? 'text-white' : 'text-danger'} />
              {clearArmed && 'Tap again'}
            </Button>
          )}
          <Button
            size="lg"
            className="h-14 flex-1 text-base"
            onClick={onPlace}
            disabled={!canPlace || count === 0}
            loading={isPlacing}
            icon={<Send size={18} />}
          >
            {isPlacing ? 'Sending...' : existingOrder ? 'Send to kitchen' : 'Place order & KOT'}
            <kbd className="ml-2 hidden rounded bg-slate-900/10 px-1.5 py-0.5 text-xs font-semibold xl:inline">Ctrl ↵</kbd>
          </Button>
        </div>
      </div>
    </div>
  );
}