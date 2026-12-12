import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Combine, Command, ReceiptText, Split } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { qk } from '../../shared/lib/queryKeys';
import { useStockoutToast } from '../../shared/realtime/useStockoutToast';
import Spinner from '../../shared/ui/Spinner';
import BillingScreen from '../billing/BillingScreen';
import MergeOrdersModal from '../billing/components/MergeOrdersModal';
import SplitBillModal from '../billing/components/SplitBillModal';
import { isLockedByOther } from '../billing/utils';
import { useCartStore } from '../cart/store';
import { useHotkeys } from '../pos/hooks';
import { useActiveCategories, useActiveMenu } from '../menu/hooks';
import { useActiveOrders, useOrder, usePlaceOrder } from '../orders/hooks';
import { useTableLock, useTables } from '../tables/hooks';
import CashierCartPanel from './components/CashierCartPanel';
import CashierMenuPanel, { MENU_SEARCH_ID, quickAddMode } from './components/CashierMenuPanel';
import CashierTableGrid from './components/CashierTableGrid';
import CashierTakeawayGrid from './components/CashierTakeawayGrid';
import ModeTabs from './components/ModeTabs';
import KioskClock from '../../shared/ui/KioskClock';
import { useFitViewport } from './kiosk';
import { useCashierStore } from './store';

export default function CashierOrderPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const view = useCashierStore((s) => s.view);
  const mode = useCashierStore((s) => s.mode);
  const selectedTableId = useCashierStore((s) => s.selectedTableId);
  const activeOrderId = useCashierStore((s) => s.activeOrderId);
  const billingOrderId = useCashierStore((s) => s.billingOrderId);
  const { openTable, openTakeaway, openBilling, backToGrid, reset } = useCashierStore.getState();

  // ── Server data (cached, kept fresh by socket events via useRealtimeSync) ──
  const tablesQ = useTables();
  const menuQ = useActiveMenu();
  const categoriesQ = useActiveCategories();
  const activeOrdersQ = useActiveOrders();
  const orderQ = useOrder(activeOrderId);
  const placeOrder = usePlaceOrder();
  const fitRef = useFitViewport(); // keeps the order screen inside the browser window
  const [dialog, setDialog] = useState(null); // 'merge' | 'split'
  const placing = useRef(false); // isPending lags a tick behind; guard fast double taps synchronously

  const lockTable = useTableLock(selectedTableId);
  useStockoutToast();

  // Leaving the page must not leave a half-open order behind (the table lock is released by useTableLock).
  useEffect(() => () => reset(), [reset]);

  // Never allow "place" before the existing order has loaded, or we'd create a duplicate order.
  const orderReady = !activeOrderId || orderQ.isSuccess;

  const tables = tablesQ.data ?? [];
  const selectedTable = useMemo(() => tables.find((t) => t.id === selectedTableId) ?? null, [tables, selectedTableId]);
  const takeawayOrders = useMemo(
    () => (activeOrdersQ.data ?? []).filter((o) => o.order_type === 'takeaway'),
    [activeOrdersQ.data]
  );

  const refreshLists = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: qk.tables.all });
    queryClient.invalidateQueries({ queryKey: qk.orders.all });
  }, [queryClient]);

  const handleBack = useCallback(() => {
    backToGrid();
    refreshLists();
  }, [backToGrid, refreshLists]);

  const handleOpenTable = useCallback(
    async (table) => {
      if (isLockedByOther(table, user?.id)) {
        toast.error(`Table locked by ${table.locked_by_name}`);
        return;
      }
      const locked = await lockTable(table.id);
      if (!locked) return; // someone else got it first
      openTable(table.id, table.current_order_id);
    },
    [user?.id, lockTable, openTable]
  );

  const handlePlaceOrder = () => {
    const items = useCartStore.getState().items;
    if (items.length === 0 || placing.current || !orderReady) return;
    placing.current = true;
    placeOrder.mutate(
      {
        orderId: activeOrderId, // append when we are on an existing order
        orderType: mode === 'takeaway' ? 'takeaway' : 'dine_in',
        tableId: mode === 'takeaway' ? null : selectedTableId,
        items,
      },
      {
        onSuccess: handleBack,
        onSettled: () => { placing.current = false; },
      }
    );
  };

  // Keyboard shortcuts while taking an order: Ctrl+K quick add, / search, Ctrl+Enter send.
  useHotkeys(
    {
      'mod+k': () => quickAddMode(useCashierStore),
      '/': () => {
        document.getElementById(MENU_SEARCH_ID)?.focus();
      },
      'mod+enter': () => {
        handlePlaceOrder();
      },
    },
    view === 'order'
  );

  // ── Loading / error ──
  if (tablesQ.isPending || menuQ.isPending || categoriesQ.isPending) return <Spinner />;

  if (tablesQ.isError || menuQ.isError || categoriesQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load POS data.{' '}
        <button
          onClick={() => [tablesQ, menuQ, categoriesQ].forEach((q) => q.isError && q.refetch())}
          className="text-primary font-bold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (view === 'billing') {
    return <BillingScreen orderId={billingOrderId} tables={tables} userId={user?.id} onBack={handleBack} onDone={handleBack} onSwitch={openBilling} />;
  }

  if (view === 'order') {
    const order = activeOrderId ? orderQ.data : null;
    const canMerge = !!order?.table_id && order.order_type !== 'takeaway';
    const canSplit = (order?.items ?? []).filter((i) => i.status !== 'cancelled').length > 1;
    const action = 'flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-base font-semibold text-slate-900 shadow-sm transition hover:border-slate-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40';
    // Kiosk order screen: one fixed screen, no page scroll. useFitViewport pins it to the visible area.
    return (
      <div ref={fitRef} className="flex h-full overflow-hidden">
        <CashierMenuPanel
          menu={menuQ.data}
          categories={categoriesQ.data}
          selectedTable={selectedTable}
          onBack={handleBack}
          allowStock
          footer={
            <div className="flex shrink-0 gap-2 border-t border-slate-200 bg-white p-2">
              <button type="button" disabled={!canMerge} onClick={() => setDialog('merge')} className={action}><Combine size={20} /> Merge table</button>
              <button type="button" disabled={!canSplit} onClick={() => setDialog('split')} className={action}><Split size={20} /> Split bill</button>
            </div>
          }
          slimNav
          showBack
          actions={[
            { id: 'quick', label: 'Quick add', Icon: Command, tone: 'light', title: 'Quick add (Ctrl+K)', onClick: () => quickAddMode(useCashierStore) },
            {
              id: 'bill',
              label: 'Bill',
              Icon: ReceiptText,
              tone: 'dark',
              hidden: !activeOrderId,
              onClick: () => {
                if (useCartStore.getState().items.length > 0 && !window.confirm('Discard the new items in the cart?')) return;
                openBilling(activeOrderId);
              },
            },
          ]}
        />

        <aside className="flex w-[clamp(290px,32vw,400px)] shrink-0 flex-col border-l border-slate-200">
          <CashierCartPanel
            existingOrder={orderQ.data}
            selectedTable={selectedTable}
            canPlace={orderReady}
            isPlacing={placeOrder.isPending}
            onPlace={handlePlaceOrder}
          />
        </aside>

        {dialog === 'merge' && order && <MergeOrdersModal order={order} userId={user?.id} onClose={() => setDialog(null)} onMerged={() => setDialog(null)} />}
        {dialog === 'split' && order && <SplitBillModal order={order} onClose={() => setDialog(null)} onSplit={() => setDialog(null)} />}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-4 sm:px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900">Take order</h1>
        </div>
        <KioskClock />
      </div>
      <div className="shrink-0 px-4 pt-3 sm:px-6"><ModeTabs /></div>
      {mode === 'dinein' ? (
        <CashierTableGrid tables={tables} userId={user?.id} onOpen={handleOpenTable} />
      ) : (
        <CashierTakeawayGrid orders={takeawayOrders} onNew={() => openTakeaway()} onOpen={openTakeaway} />
      )}
    </div>
  );
}