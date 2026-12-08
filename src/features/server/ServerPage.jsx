import { useCallback, useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { qk } from '../../shared/lib/queryKeys';
import { useStockoutToast } from '../../shared/realtime/useStockoutToast';
import { useCartStore } from '../cart/store';
import { useActiveCategories, useActiveMenu } from '../menu/hooks';
import { useActiveOrders, useOrder, usePlaceOrder } from '../orders/hooks';
import { useTableLock, useTables } from '../tables/hooks';
import CartPanel from './components/CartPanel';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import MenuPanel from './components/MenuPanel';
import ModeToggle from './components/ModeToggle';
import PriceEditModal from './components/PriceEditModal';
import TableGrid from './components/TableGrid';
import TakeawayList from './components/TakeawayList';
import { useServerStore } from './store';

const Spinner = () => (
  <div className="p-8 text-center flex items-center justify-center h-full">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
  </div>
);

export default function ServerPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const view = useServerStore((s) => s.view);
  const mode = useServerStore((s) => s.mode);
  const selectedTableId = useServerStore((s) => s.selectedTableId);
  const activeOrderId = useServerStore((s) => s.activeOrderId);
  const { openTable, openTakeaway, backToTables, reset } = useServerStore.getState();

  // ── Server data (cached, kept fresh by socket events via useRealtimeSync) ──
  const tablesQ = useTables();
  const menuQ = useActiveMenu();
  const categoriesQ = useActiveCategories();
  const activeOrdersQ = useActiveOrders();
  const orderQ = useOrder(activeOrderId);
  const placeOrder = usePlaceOrder();

  const lockTable = useTableLock(selectedTableId);
  useStockoutToast();

  // Leaving the page must not leave a half-open order behind (the table lock is released by useTableLock).
  useEffect(() => () => reset(), [reset]);

  const tables = tablesQ.data ?? [];
  const selectedTable = useMemo(() => tables.find((t) => t.id === selectedTableId) ?? null, [tables, selectedTableId]);
  const takeawayOrders = useMemo(
    () => (activeOrdersQ.data ?? []).filter((o) => o.order_type === 'takeaway'),
    [activeOrdersQ.data]
  );

  const handleTableClick = useCallback(
    async (table) => {
      if (table.is_locked && table.lock_holder_id !== user?.id) {
        toast.error(`Table is locked by ${table.locked_by_name}`);
        return;
      }
      const locked = await lockTable(table.id);
      if (!locked) return; // someone else got it first
      openTable(table.id, table.current_order_id);
    },
    [user?.id, lockTable, openTable]
  );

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

  return (
    <div className="h-full flex overflow-hidden">
      {view === 'tables' && (
        <div className="flex-1 flex flex-col bg-slate-100 overflow-hidden">
          <ModeToggle />
          {mode === 'dinein' ? (
            <TableGrid tables={tables} userId={user?.id} onSelect={handleTableClick} />
          ) : (
            <TakeawayList orders={takeawayOrders} onNew={() => openTakeaway()} onOpen={openTakeaway} />
          )}
        </div>
      )}

      {view === 'order' && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
          <MenuPanel
            menu={menuQ.data}
            categories={categoriesQ.data}
            selectedTable={selectedTable}
            onBack={handleBack}
          />
          <CartPanel
            existingOrder={orderQ.data}
            selectedTable={selectedTable}
            canPlace={orderReady}
            isPlacing={placeOrder.isPending}
            onPlace={handlePlaceOrder}
          />
        </div>
      )}

      <PriceEditModal orderId={activeOrderId} />
      <ConfirmDeleteModal orderId={activeOrderId} />
    </div>
  );
}
