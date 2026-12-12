import { tokenOf } from '../../shared/lib/takeawayToken';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import {
  addOrderItems,
  createKot,
  createOrder,
  deleteOrderItem,
  fetchActiveOrders,
  fetchOrder,
  mergeOrders,
  patchItemPrice,
  patchItemQuantity,
  splitOrder,
} from './api';

export const useActiveOrders = () =>
  useQuery({ queryKey: qk.orders.active(), queryFn: fetchActiveOrders });

/** One order with its items. Disabled until we have an id. */
export const useOrder = (orderId) =>
  useQuery({ queryKey: qk.orders.detail(orderId), queryFn: () => fetchOrder(orderId), enabled: !!orderId });

/**
 * Create the order (or append to `orderId`), then send every not-yet-KOT'd item to the kitchen.
 * vars: { orderId?, orderType, tableId, items }
 */
export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, orderType, tableId, items }) => {
      let id = orderId;
      if (id) {
        await addOrderItems(id, items);
      } else {
        const created = await createOrder({ order_type: orderType, table_id: tableId, items });
        id = created.id;
      }

      const order = await fetchOrder(id);
      const unsent = order.items.filter((i) => i.kot_id === null && i.status !== 'cancelled').map((i) => i.id);
      if (unsent.length === 0) return { orderId: id, kotSent: false, token: tokenOf(order) };

      await createKot(id, unsent);
      return { orderId: id, kotSent: true, token: tokenOf(order) };
    },
    onSuccess: ({ kotSent, token }) => {
      if (kotSent) toast.success(token ? `Token ${token} · KOT sent to kitchen` : 'Order Placed and KOT Sent to Kitchen!');
    },
    onError: (err) => toast.error(apiErrorMessage(err, 'Error placing order')),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.orders.all });
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
      queryClient.invalidateQueries({ queryKey: qk.kots.all });
    },
  });
}

export function useDeleteOrderItem(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId) => deleteOrderItem(orderId, itemId),
    onSuccess: () => toast.success('Item removed from order'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting item')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.orders.all }),
  });
}

export function useUpdateItemPrice(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, newPrice }) => patchItemPrice(orderId, itemId, newPrice),
    onSuccess: () => toast.success('Price updated'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error updating price')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.orders.all }),
  });
}

/** +/- on the payment screen. vars: { itemId, quantity } */
export function useUpdateItemQuantity(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }) => patchItemQuantity(orderId, itemId, quantity),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error updating quantity')),
    // returned, so isPending stays true until the fresh total has arrived
    onSettled: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: qk.orders.all }),
      queryClient.invalidateQueries({ queryKey: qk.kots.all }),
    ]),
  });
}

/** Merge another open order into `orderId`. vars: sourceOrderId */
export function useMergeOrders(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sourceOrderId) => mergeOrders(orderId, sourceOrderId),
    onSuccess: () => toast.success('Tables merged into one bill'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error merging tables')),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.orders.all });
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
      queryClient.invalidateQueries({ queryKey: qk.kots.all });
    },
  });
}

/** Move the chosen items of `orderId` to a new bill. vars: array of order item ids. Resolves to the new order. */
export function useSplitOrder(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items) => splitOrder(orderId, items),
    onSuccess: () => toast.success('Bill split'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error splitting bill')),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: qk.orders.all });
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
      queryClient.invalidateQueries({ queryKey: qk.kots.all });
    },
  });
}
