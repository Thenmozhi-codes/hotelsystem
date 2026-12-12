import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Combine, PackagePlus, Split } from 'lucide-react';
import AddonModal from './components/AddonModal';
import MergeOrdersModal from '../billing/components/MergeOrdersModal';
import SplitBillModal from '../billing/components/SplitBillModal';
import { useAuth } from '../../contexts/AuthContext';
import { qk } from '../../shared/lib/queryKeys';
import { useStockoutToast } from '../../shared/realtime/useStockoutToast';
import { confirmAction } from '../../shared/ui/touch/confirm';
import BillingScreen from '../billing/BillingScreen';
import { useCartStore } from '../cart/store';
import { useActiveCategories, useActiveMenu } from '../menu/hooks';
import { useActiveOrders, useOrder, usePlaceOrder } from '../orders/hooks';
import { useTableLock, useTables } from '../tables/hooks';
import CartPanel from './components/CartPanel';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import MenuPanel from './components/MenuPanel';
import PriceEditModal from './components/PriceEditModal';
import TableDrawer from './components/TableDrawer';
import { statusOf } from './tableStatus';
import TableManagement from './components/TableManagement';
import OpenOrdersView from './components/OpenOrdersView';
import { useFitViewport } from '../cashier/kiosk';
import { useServerStore } from './store';

const Spinner = () => (
  <div className="p-8 text-center flex items-center justify-center h-full">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
  </div>
);

/**
 * The order-taking POS. The waiter uses it as is. The cashier gets the very same screens (`canPay`) plus a
 * Payment button that opens the billing screen (discount, GST, split / merge, cash / card / UPI) for an order.
 */
export default function ServerPage({ canPay = false }) {
  const { user } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  const view = useServerStore((s) => s.view);
  const mode = useServerStore((s) => s.mode);
  const selectedTableId = useServerStore((s) => s.selectedTableId);
  const activeOrderId = useServerStore((s) => s.activeOrderId);
  const billingOrderId = useServerStore((s) => s.billingOrderId);
  const { openTable, openTakeaway, openBilling, backToTables, reset } = useServerStore.getState();

  // ── Server data (cached, kept fresh by socket events via useRealtimeSync) ──
  const tablesQ = useTables();
  const menuQ = useActiveMenu();
  const categoriesQ = useActiveCategories();
  const activeOrdersQ = useActiveOrders();
  const orderQ = useOrder(activeOrderId);
  const placeOrder = usePlaceOrder();
  const fitRef = useFitViewport(); // keeps the order screen inside the browser window

  const lockTable = useTableLock(selectedTableId);
  useStockoutToast();

  const [drawerId, setDrawerId] = useState(null);
  const [dialog, setDialog] = useState(null); // 'addon' | 'merge' | 'split'

  // Leaving the page must not leave a half-open order behind (the table lock is released by useTableLock).
  useEffect(() => () => reset(), [reset]);

  // Coming back from another cashier page (History) through the dock: land on the screen that was asked for.
  useEffect(() => {
    const want = location.state;
    if (!want) return;
    const st = useServerStore.getState();
    if (want.mode) st.setMode(want.mode);
    if (want.view === 'orders') st.openOrders();
  }, [location.state]);

  const tables = tablesQ.data ?? [];
  const selectedTable = useMemo(() => tables.find((t) => t.id === selectedTableId) ?? null, [tables, selectedTableId]);
  const takeawayOrders = useMemo(
    () => (activeOrdersQ.data ?? []).filter((o) => o.order_type === 'takeaway'),
    [activeOrdersQ.data]
  );

  const handleTableClick = useCallback(
    async (table, orderId = table.current_order_id) => {
      if (table.is_locked && table.lock_holder_id !== user?.id) {
        toast.error(`Table is locked by ${table.locked_by_name}`);
        return;
      }
      const locked = await lockTable(table.id);
      if (!locked) return; // someone else got it first
      openTable(table.id, orderId);
    },
    [user?.id, lockTable, openTable]
  );

  const rowOf = (table) => {
    const order = (activeOrdersQ.data ?? []).find((o) => o.table_id === table.id);
    return { table, order, key: statusOf(table, order) };
  };
  // Free tables go straight to a new order; every other state opens the drawer first.
  const handleFloorTap = (table) => (rowOf(table).key === 'free' ? handleTableClick(table) : setDrawerId(table.id));
  const drawerTable = tables.find((t) => t.id === drawerId);

  /** From the Open Orders panel: jump into a running order (table or takeaway). */
  const handleOpenOrder = async (order) => {
    const st = useServerStore.getState();
    if (st.view === 'order' && useCartStore.getState().items.length > 0
      && !(await confirmAction({ title: 'Discard the items in the cart?', message: 'They have not been sent to the kitchen.', confirmLabel: 'Discard' }))) return;
    if (order.order_type === 'takeaway') {
      st.setMode('takeaway');
      st.openTakeaway(order.id);
      return;
    }
    const table = tables.find((t) => t.id === order.table_id);
    if (!table) return;
    st.setMode('dinein');
    handleTableClick(table, order.id);
  };

  const handleBack = useCallback(() => {
    backToTables();
    queryClient.invalidateQueries({ queryKey: qk.tables.all });
  }, [backToTables, queryClient]);

  const handlePlaceOrder = () => {
    const items = useCartStore.getState().items;
    if (items.length === 0 || placeOrder.isPending) return;
    placeOrder.mutate(
      {
        orderId: activeOrderId, // append when we are on an existing order
        orderType: mode === 'takeaway' ? 'takeaway' : 'dine_in',
        tableId: mode === 'takeaway' ? null : selectedTableId,
        items,
      },
      { onSuccess: handleBack }
    );
  };

  /** Cashier: pay this order. Tap from the table drawer, the open-orders list or the takeaway list. */
  const handlePayOrder = (order) => {
    if (order.order_type === 'takeaway') useServerStore.getState().setMode('takeaway');
    setDrawerId(null);
    openBilling(order.id);
  };

  /** Cashier: the Payment button under Send to Kitchen. New items go to the kitchen first, then the bill opens. */
  const handlePaymentFromCart = () => {
    if (placeOrder.isPending) return;
    const items = useCartStore.getState().items;
    if (items.length === 0) {
      if (activeOrderId) openBilling(activeOrderId);
      return;
    }
    placeOrder.mutate(
      {
        orderId: activeOrderId,
        orderType: mode === 'takeaway' ? 'takeaway' : 'dine_in',
        tableId: mode === 'takeaway' ? null : selectedTableId,
        items,
      },
      { onSuccess: ({ orderId }) => openBilling(orderId) }
    );
  };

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

  // Never allow "place" before the existing order has loaded, or we'd create a duplicate order.
  const orderReady = !activeOrderId || orderQ.isSuccess;

  // Bar under the menu: add-ons for everyone, merge / split for the cashier.
  const current = view === 'order' && activeOrderId ? orderQ.data : null;
  const canMerge = !!current?.table_id && current.order_type !== 'takeaway';
  const canSplit = (current?.items ?? []).filter((i) => i.status !== 'cancelled').reduce((n, i) => n + Number(i.quantity), 0) > 1;
  const action = 'flex h-14 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-base font-semibold text-slate-900 shadow-sm transition hover:border-slate-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40';
  const menuBar = (
    <div className="flex shrink-0 gap-2 border-t border-slate-200 bg-white p-2">
      <button type="button" onClick={() => setDialog('addon')} className={action}><PackagePlus size={20} /> Add-on</button>
      {canPay && <>
      <button type="button" disabled={!canMerge} onClick={() => setDialog('merge')} className={action}><Combine size={20} /> Merge table</button>
      <button type="button" disabled={!canSplit} onClick={() => setDialog('split')} className={action}><Split size={20} /> Split bill</button>
      </>}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative h-full flex overflow-hidden">
      {view === 'tables' && (
        <TableManagement
          tables={tables}
          userId={user?.id}
          onSelect={handleFloorTap}
          takeawayOrders={takeawayOrders}
          onNewTakeaway={() => openTakeaway()}
          onOpenTakeaway={openTakeaway}
          onPayTakeaway={canPay ? handlePayOrder : undefined}
        />
      )}

      {view === 'tables' && mode === 'dinein' && drawerTable && (
        <TableDrawer
          key={drawerTable.id}
          row={rowOf(drawerTable)}
          userId={user?.id}
          onClose={() => setDrawerId(null)}
          onAddItems={(table) => { setDrawerId(null); handleTableClick(table); }}
          onPay={canPay ? handlePayOrder : undefined}
        />
      )}

      {view === 'order' && (
        <div ref={fitRef} className="flex-1 flex overflow-hidden relative">
          <MenuPanel
            footer={menuBar}
            menu={menuQ.data}
            categories={categoriesQ.data}
            selectedTable={selectedTable}
            onBack={handleBack}
          />
          <CartPanel
            menu={menuQ.data}
            existingOrder={orderQ.data}
            selectedTable={selectedTable}
            canPlace={orderReady}
            isPlacing={placeOrder.isPending}
            onPlace={handlePlaceOrder}
            canPay={canPay}
            onPay={handlePaymentFromCart}
          />
        </div>
      )}

      {view === 'orders' && (
        <OpenOrdersView orders={activeOrdersQ.data ?? []} tables={tables} onOpen={handleOpenOrder} onPay={canPay ? handlePayOrder : undefined} />
      )}

      {view === 'billing' && billingOrderId && (
        <div className="min-w-0 flex-1 overflow-hidden bg-slate-50">
          <BillingScreen
            orderId={billingOrderId}
            tables={tables}
            userId={user?.id}
            onBack={handleBack}
            onDone={handleBack}
            onSwitch={openBilling}
          />
        </div>
      )}

      {dialog === 'addon' && view === 'order' && <AddonModal sentItems={current?.items} onClose={() => setDialog(null)} />}
      {dialog === 'merge' && current && <MergeOrdersModal order={current} userId={user?.id} onClose={() => setDialog(null)} onMerged={() => setDialog(null)} />}
      {dialog === 'split' && current && <SplitBillModal order={current} onClose={() => setDialog(null)} onSplit={(id) => { setDialog(null); openBilling(id); }} />}
      <PriceEditModal orderId={activeOrderId} />
      <ConfirmDeleteModal orderId={activeOrderId} />
    </div>
    </MotionConfig>
  );
}