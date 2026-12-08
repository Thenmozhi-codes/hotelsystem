import { AnimatePresence } from 'motion/react';
import { Send, ShoppingBag } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import { selectCartCount, selectCartTotal, useCartStore } from '../../cart/store';
import AnimatedNumber from '../../pos/components/AnimatedNumber';
import { useCashierStore } from '../store';
import CashierCartLine from './CashierCartLine';
import OrderedItems from './OrderedItems';

/** The order being built. Fills its parent, so the page decides if it is a side panel or a bottom sheet. */
export default function CashierCartPanel({ existingOrder, selectedTable, canPlace, isPlacing, onPlace, inSheet = false }) {
  const mode = useCashierStore((s) => s.mode);
  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className={`shrink-0 bg-gradient-to-r from-slate-900 to-slate-950 py-4 pl-5 text-white ${inSheet ? 'pr-16' : 'pr-5'}`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-xl font-semibold">
            <ShoppingBag size={20} className="text-accent" />
            {mode === 'dinein' && selectedTable ? `Table ${selectedTable.table_no}` : 'Takeaway'}
          </h2>
          {count > 0 && (
            <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-bold text-accent">
              {totalQty} item{totalQty === 1 ? '' : 's'}
            </span>
          )}
        </div>
        {existingOrder && <p className="mt-1 text-xs text-slate-400">Appending to #{existingOrder.order_number}</p>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {existingOrder?.items?.length > 0 && <OrderedItems items={existingOrder.items} />}

        {count === 0 && (
          <div className="flex h-full min-h-48 flex-col items-center justify-center px-6 py-10 text-center text-slate-400">
            <ShoppingBag size={44} className="mb-3 text-slate-300" />
            <p className="text-sm font-semibold text-slate-500">{existingOrder ? 'No new items yet' : 'Cart is empty'}</p>
            <p className="mt-1 text-xs">Tap an item to add it, or press <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 font-semibold text-slate-500">Ctrl K</kbd> and type its code</p>
          </div>
        )}

        {count > 0 && (
          <div className="px-3 pb-3 pt-3">
            {existingOrder?.items?.length > 0 && (
              <div className="mb-2 flex items-center gap-2 px-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-primary">New items</h3>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {items.map((item) => <CashierCartLine key={item.menu_item_id} item={item} />)}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {count > 0 && (
        <div className="shrink-0 space-y-3 border-t border-slate-200 bg-white p-4">
          <div className="flex items-end justify-between">
            <span className="text-sm font-medium text-slate-500">New items total</span>
            <AnimatedNumber value={total} className="font-display text-3xl font-semibold text-slate-900" />
          </div>
          <Button
            size="lg"
            className="w-full shadow-lg shadow-primary/25"
            onClick={onPlace}
            disabled={!canPlace}
            loading={isPlacing}
            icon={<Send size={18} />}
          >
            {isPlacing ? 'Sending...' : existingOrder ? 'Send to Kitchen' : 'Place Order & KOT'}
            <kbd className="ml-2 hidden rounded bg-white/20 px-1.5 py-0.5 text-[11px] font-semibold lg:inline">Ctrl ↵</kbd>
          </Button>
        </div>
      )}
    </div>
  );
}
