import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, History, LayoutGrid, LogOut, Maximize, MoreHorizontal, Plus, ReceiptText, RefreshCw, Search, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../contexts/AuthContext';
import { useCartStore } from '../../cart/store';
import { useActiveOrders } from '../../orders/hooks';
import { qk } from '../../../shared/lib/queryKeys';
import { useServerStore } from '../store';
import { quickAddMode } from '../../cashier/components/CashierMenuPanel';
import { confirmAction } from '../../../shared/ui/touch/confirm';
import { useIsMobile } from '../../../shared/hooks/useMedia';
import FullPage from '../../../shared/ui/FullPage';

/** True when it is fine to leave the order screen (empty cart, or the waiter agrees to drop it). */
const canLeaveOrder = async () => {
  const view = useServerStore.getState().view;
  const items = useCartStore.getState().items;
  return view !== 'order' || items.length === 0 || confirmAction({ title: 'Discard the items in the cart?', message: 'They have not been sent to the kitchen.', confirmLabel: 'Discard' });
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


/** One slot of the phone bottom bar. */
function NavSlot({ label, Icon, active, badge, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition active:scale-95 ${active ? 'text-primary' : 'text-slate-500'}`}
    >
      <span className="relative">
        <Icon size={24} strokeWidth={active ? 2.4 : 2} />
        {badge > 0 && (
          <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-danger px-1 text-[10px] font-extrabold text-white">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      <span className="text-[11px] font-bold leading-none">{label}</span>
      <span aria-hidden="true" className={`mt-0.5 h-[3px] w-7 rounded-full transition-colors ${active ? 'bg-accent' : 'bg-transparent'}`} />
    </button>
  );
}

/** A row on the "More" page. */
function MoreRow({ label, Icon, danger, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border bg-white px-4 text-left text-base font-semibold transition active:scale-[0.99] ${danger ? 'border-danger/30 text-danger' : 'border-slate-200 text-slate-800'}`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${danger ? 'bg-danger/10' : 'bg-slate-100 text-slate-600'}`}><Icon size={19} /></span>
      {label}
    </button>
  );
}

/**
 * Phone bottom bar: Tables, Takeaway, a raised New button in the middle, Open Orders and More.
 * More is a full page (no pop-up) with History (cashier), Refresh, Full screen and Log out.
 */
function MobileDock({ actions, onTables, mode, view, onHistory, activeCount, isCashier, logout }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const closeThen = (fn) => () => { setMoreOpen(false); fn(); };

  return (
    <>
      <nav aria-label="Shortcuts" className="relative z-10 shrink-0 rounded-t-3xl border-t border-slate-200 bg-white px-2 pb-[max(0.375rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_24px_-10px_rgba(11,27,51,0.22)]">
        <div className="mx-auto flex max-w-md items-end">
          <NavSlot label="Tables" Icon={LayoutGrid} active={onTables && mode === 'dinein'} onClick={actions.tables} />
          <NavSlot label="Takeaway" Icon={ShoppingBag} active={onTables && mode === 'takeaway'} onClick={actions.takeaway} />
          <div className="flex w-[4.75rem] shrink-0 flex-col items-center">
            <button
              type="button"
              onClick={actions.newTakeaway}
              aria-label="New takeaway order"
              className="-mt-7 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-accent to-primary text-white shadow-[0_8px_18px_-4px_rgba(180,95,6,0.65)] ring-4 ring-white transition active:scale-90"
            >
              <Plus size={30} strokeWidth={2.6} />
            </button>
            <span className="mt-1 text-[11px] font-bold leading-none text-primary">New</span>
            <span className="mt-0.5 h-[3px]" />
          </div>
          <NavSlot label="Orders" Icon={ReceiptText} badge={activeCount} active={view === 'orders' && !onHistory} onClick={actions.orders} />
          <NavSlot label="More" Icon={MoreHorizontal} active={onHistory || moreOpen} onClick={() => setMoreOpen(true)} />
        </div>
      </nav>

      {moreOpen && (
        <FullPage title="More" size="sm" card={false} onClose={() => setMoreOpen(false)}>
          <div className="space-y-2.5">
            {isCashier && <MoreRow label="History" Icon={History} onClick={closeThen(actions.history)} />}
            <MoreRow label="Refresh data" Icon={RefreshCw} onClick={closeThen(actions.refresh)} />
            <MoreRow label="Full screen" Icon={Maximize} onClick={closeThen(actions.fullscreen)} />
            <MoreRow label="Log out" Icon={LogOut} danger onClick={logout} />
          </div>
        </FullPage>
      )}
    </>
  );
}

/** Bottom shortcut bar for the server POS: one tap (or an F-key) to anywhere the waiter needs. */
export default function ServerDock() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const view = useServerStore((s) => s.view);
  const mode = useServerStore((s) => s.mode);
  const activeCount = (useActiveOrders().data ?? []).length;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const isCashier = pathname.startsWith('/cashier');
  const onHistory = pathname === '/cashier/history';

  const actions = useMemo(() => {
    const st = () => useServerStore.getState();
    // On the cashier's History page the order screens are not mounted: go back to them, asking for the right one.
    const fromHistory = (state) => { navigate('/cashier', { state }); };
    const toTables = async (nextMode) => {
      if (onHistory) return fromHistory({ mode: nextMode });
      if (!(await canLeaveOrder())) return;
      st().backToTables();
      st().setMode(nextMode);
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
    };
    return {
      tables: () => toTables('dinein'),
      takeaway: () => toTables('takeaway'),
      newTakeaway: async () => {
        if (onHistory) return fromHistory({ mode: 'takeaway' });
        if (!(await canLeaveOrder())) return;
        st().setMode('takeaway');
        st().openTakeaway();
      },
      back: async () => {
        if (onHistory) return fromHistory({ mode: 'dinein' });
        if (await canLeaveOrder()) st().backToTables();
      },
      search: () => st().view === 'order' && quickAddMode(useServerStore),
      orders: async () => {
        if (onHistory) return fromHistory({ view: 'orders' });
        if (await canLeaveOrder()) st().openOrders();
      },
      history: () => navigate('/cashier/history'),
      refresh: () => { queryClient.invalidateQueries(); toast.success('Refreshed'); },
      fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
    };
  }, [queryClient, navigate, onHistory]);

  // F-key shortcuts. preventDefault so the browser's own F3 find / F5 reload stay out of the way.
  useEffect(() => {
    const onKey = (e) => {
      const map = { F2: actions.tables, F3: actions.takeaway, F4: actions.orders, ...(isCashier ? { F5: actions.history } : {}) };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); actions.search(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions, isCashier]);

  const onTables = view === 'tables' && !onHistory;

  // Phones: the order screen has its own top bar and cart bar, so the dock steps aside there.
  if (mobile) {
    if (view === 'order' && !onHistory) return null;
    return <MobileDock actions={actions} onTables={onTables} mode={mode} view={view} onHistory={onHistory} activeCount={activeCount} isCashier={isCashier} logout={logout} />;
  }

  return (
    <nav className="shrink-0 overflow-x-auto border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_14px_rgba(60,40,20,0.06)]" aria-label="Shortcuts">
      <div className="mx-auto flex w-max items-center gap-3">
        <Tile label="Back" Icon={ArrowLeft} disabled={onTables && !onHistory} onClick={actions.back} />
        <Tile label="Tables" Icon={LayoutGrid} hint="F2" active={onTables && mode === 'dinein'} onClick={actions.tables} />
        <Tile label="Takeaway" Icon={ShoppingBag} hint="F3" active={onTables && mode === 'takeaway'} onClick={actions.takeaway} />
        <Tile label="New Take" Icon={Plus} onClick={actions.newTakeaway} />
        <Tile label="Quick Add" Icon={Search} hint="Ctrl+K" disabled={view !== 'order' || onHistory} onClick={actions.search} />
        <Tile label="Open Orders" Icon={ReceiptText} hint="F4" badge={activeCount} active={view === 'orders' && !onHistory} onClick={actions.orders} />
        {isCashier && <Tile label="History" Icon={History} hint="F5" active={onHistory} onClick={actions.history} />}
        <span className="mx-1 h-11 w-px bg-slate-200" />
        <Tile label="Refresh" Icon={RefreshCw} onClick={actions.refresh} />
        <Tile label="Full" Icon={Maximize} onClick={actions.fullscreen} />
        <Tile label="Log out" Icon={LogOut} onClick={logout} />
      </div>
    </nav>
  );
}