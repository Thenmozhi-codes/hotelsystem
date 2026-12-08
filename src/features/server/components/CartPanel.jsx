import { Package, Send, ShoppingBag, X } from 'lucide-react';
import { selectCartCount, selectCartTotal, useCartStore } from '../../cart/store';
import { useServerStore } from '../store';
import CartLine from './CartLine';
import KitchenItems from './KitchenItems';
import OrderStats from './OrderStats';

export default function CartPanel({ existingOrder, selectedTable, canPlace, isPlacing, onPlace }) {
  const mode = useServerStore((s) => s.mode);
  const isCartOpen = useServerStore((s) => s.isCartOpen);
  const setCartOpen = useServerStore((s) => s.setCartOpen);

  const items = useCartStore((s) => s.items);
  const count = useCartStore(selectCartCount);
  const total = useCartStore(selectCartTotal);

  const orderedItems = existingOrder?.items ?? [];
  const orderedQty = orderedItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      {isCartOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30" onClick={() => setCartOpen(false)} />
      )}

      {/* Mobile cart toggle */}
      <div className={`lg:hidden fixed bottom-24 left-4 right-4 z-30 transition-all ${isCartOpen ? 'opacity-0 translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'}`}>
        <button
          onClick={() => setCartOpen(true)}
          className="w-full bg-slate-900 text-white rounded-2xl p-4 shadow-xl flex justify-between items-center"
        >
          <div className="flex items-center gap-3 font-bold">
            <ShoppingBag size={24} className="text-primary shrink-0" />
            <div className="flex flex-col items-start text-left leading-tight">
              <span className="text-sm">{count} {existingOrder ? 'New Items' : 'Items'}</span>
              {orderedItems.length > 0 && (
                <span className="text-xs text-slate-400 font-medium mt-0.5">+ {orderedQty} Ordered</span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end text-right leading-tight">
            <span className="font-bold text-primary text-sm">₹{total.toFixed(2)}</span>
          </div>
        </button>
      </div>

      {/* Cart sheet */}
      <div
        className={`
          fixed inset-x-0 bottom-0 h-[85vh] bg-white flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.15)] z-40 transition-transform duration-300 ease-in-out rounded-t-3xl
          lg:relative lg:inset-auto lg:h-full lg:w-[420px] lg:rounded-none lg:translate-y-0 lg:shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] lg:z-10 shrink-0
          ${isCartOpen ? 'translate-y-0' : 'translate-y-full'}
        `}
      >
        <div className="lg:hidden w-full flex justify-center py-3 cursor-grab" onClick={() => setCartOpen(false)}>
          <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="p-4 bg-slate-900 text-white shrink-0">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold flex items-center gap-2 whitespace-nowrap">
                  <ShoppingBag size={20} className="text-primary shrink-0" /> Order
                </h2>
                {mode === 'dinein' && selectedTable && (
                  <span className="bg-slate-800 px-3 py-1 rounded-lg font-bold text-primary text-sm whitespace-nowrap">
                    Table {selectedTable.table_no}
                  </span>
                )}
                {mode === 'takeaway' && (
                  <span className="bg-emerald-800/50 px-3 py-1 rounded-lg font-bold text-emerald-300 text-sm whitespace-nowrap flex items-center gap-1">
                    <Package size={12} /> Takeaway
                  </span>
                )}
              </div>
              {existingOrder && <p className="text-xs text-slate-400 mt-1 truncate">Appending to #{existingOrder.order_number}</p>}
              <OrderStats order={existingOrder} />
            </div>
            <button
              onClick={() => setCartOpen(false)}
              className="lg:hidden shrink-0 bg-red-800 p-2 rounded-full text-slate-300 hover:text-white hover:bg-slate-700 transition-colors mt-1"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 space-y-4">
          {orderedItems.length > 0 && <KitchenItems items={orderedItems} />}

          {items.length > 0 && (
            <div>
              {orderedItems.length > 0 && (
                <h3 className="text-xs font-bold text-primary uppercase mb-3 tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> New Items
                </h3>
              )}
              <div className="space-y-3">
                {items.map((item) => (
                  <CartLine key={item.menu_item_id} item={item} />
                ))}
              </div>
            </div>
          )}

          {items.length === 0 && !existingOrder && (
            <div className="h-40 flex flex-col items-center justify-center text-slate-400">
              <ShoppingBag size={48} className="mb-2 opacity-20" />
              <p>Cart is empty</p>
              <p className="text-xs mt-1">Tap items to add</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 shrink-0">
          {items.length > 0 && (
            <div className="flex justify-between items-center mb-4 text-lg font-bold text-slate-800">
              <span>New Total:</span>
              <span className="text-primary">₹{total.toFixed(2)}</span>
            </div>
          )}
          <button
            disabled={!canPlace || isPlacing}
            onClick={onPlace}
            className="w-full bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-white py-4 rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-colors shadow-lg shadow-primary/30 active:scale-[0.98]"
          >
            {isPlacing ? (
              <>
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send size={24} /> {existingOrder ? 'Send to Kitchen' : 'Place Order & Send KOT'}
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
