import { useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Home, LayoutGrid, LogOut, Maximize, Plus, ReceiptText, RefreshCw, Search, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { useCartStore } from '../../cart/store';
import { useActiveOrders } from '../../orders/hooks';
import { qk } from '../../../shared/lib/queryKeys';
import { useServerStore } from '../store';
import { quickAddMode } from '../../cashier/components/CashierMenuPanel';

/** True when it is fine to leave the order screen (empty cart, or the waiter agrees to drop it). */
const canLeaveOrder = () => {
  const view = useServerStore.getState().view;
  const items = useCartStore.getState().items;
  return view !== 'order' || items.length === 0 || window.confirm('Discard the items in the cart?');
};

function Tile({ label, Icon, primary, hint, badge, active, disabled, onClick }) {
  const look = primary
    ? 'border-transparent bg-gradient-to-b from-orange-600 to-orange-700 text-white shadow-md hover:brightness-110'
    : active
      ? 'border-orange-600 bg-orange-50 text-orange-700 shadow-sm'
      : 'border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={hint ? `${label} (${hint})` : label}
      className={`relative flex h-[4.25rem] min-w-[5.5rem] shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-3 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none enabled:hover:-translate-y-1.5 enabled:hover:shadow-lg ${look}`}
    >
      <Icon size={26} strokeWidth={2.2} />
      <span className="text-[0.8125rem] font-bold leading-none">{label}</span>
      {hint && <span className="absolute right-1 top-0.5 hidden text-[9px] font-bold opacity-60 lg:block">{hint}</span>}
      {badge > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-extrabold text-white">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}

/** Bottom shortcut bar for the server POS: one tap (or an F-key) to anywhere the waiter needs. */
export default function ServerDock() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const view = useServerStore((s) => s.view);
  const mode = useServerStore((s) => s.mode);
  const activeCount = (useActiveOrders().data ?? []).length;

  const actions = useMemo(() => {
    const st = () => useServerStore.getState();
    const toTables = (nextMode) => {
      if (!canLeaveOrder()) return;
      st().backToTables();
      st().setMode(nextMode);
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
    };
    return {
      home: () => toTables('dinein'),
      tables: () => toTables('dinein'),
      takeaway: () => toTables('takeaway'),
      newTakeaway: () => {
        if (!canLeaveOrder()) return;
        st().setMode('takeaway');
        st().openTakeaway();
      },
      back: () => canLeaveOrder() && st().backToTables(),
      search: () => st().view === 'order' && quickAddMode(useServerStore),
      orders: () => { if (canLeaveOrder()) st().openOrders(); },
      refresh: () => { queryClient.invalidateQueries(); toast.success('Refreshed'); },
      fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
    };
  }, [queryClient]);

  // F-key shortcuts. preventDefault so the browser's own F1 help / F3 find stay out of the way.
  useEffect(() => {
    const onKey = (e) => {
      const map = { F1: actions.home, F2: actions.tables, F3: actions.takeaway, F4: actions.orders };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); actions.search(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions]);

  const onTables = view === 'tables';
  return (
    <nav className="shrink-0 overflow-x-auto border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_14px_rgba(60,40,20,0.06)]" aria-label="Shortcuts">
      <div className="mx-auto flex w-max items-center gap-3">
        <Tile label="Home" Icon={Home} primary hint="F1" onClick={actions.home} />
        <Tile label="Back" Icon={ArrowLeft} disabled={onTables} onClick={actions.back} />
        <Tile label="Tables" Icon={LayoutGrid} hint="F2" active={onTables && mode === 'dinein'} onClick={actions.tables} />
        <Tile label="Takeaway" Icon={ShoppingBag} hint="F3" active={onTables && mode === 'takeaway'} onClick={actions.takeaway} />
        <Tile label="New Take" Icon={Plus} onClick={actions.newTakeaway} />
        <Tile label="Quick Add" Icon={Search} hint="Ctrl+K" disabled={view !== 'order'} onClick={actions.search} />
        <Tile label="Open Orders" Icon={ReceiptText} hint="F4" badge={activeCount} active={view === 'orders'} onClick={actions.orders} />
        <span className="mx-1 h-11 w-px bg-slate-200" />
        <Tile label="Refresh" Icon={RefreshCw} onClick={actions.refresh} />
        <Tile label="Full" Icon={Maximize} onClick={actions.fullscreen} />
        <Tile label="Log out" Icon={LogOut} onClick={logout} />
      </div>
    </nav>
  );
}