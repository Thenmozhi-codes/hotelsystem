import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useSocket } from '../../contexts/SocketContext';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import {
  createCategory,
  createMenuItem,
  emitToggleStockout,
  fetchActiveCategories,
  fetchActiveMenu,
  fetchAllCategories,
  fetchAllMenuItems,
  removeCategory,
  removeMenuItem,
  updateCategory,
  updateMenuItem,
} from './api';

// Module-level so React Query can memoize the selected result.
const withAllCategory = (categories) => [{ id: 'all', name: 'All Items' }, ...categories];

/** Stock changes arrive over the socket and patch this cache (see useRealtimeSync). */
export const useActiveMenu = (enabled = true) =>
  useQuery({ queryKey: qk.menu.active(), queryFn: fetchActiveMenu, enabled });

export const useActiveCategories = () =>
  useQuery({ queryKey: qk.categories.active(), queryFn: fetchActiveCategories, select: withAllCategory });

/** Admin lists (inactive rows included). The socket's stock patch reaches the items list too: same ['menu'] prefix. */
export const useAllMenuItems = () => useQuery({ queryKey: qk.menu.list(), queryFn: fetchAllMenuItems });
export const useAllCategories = () => useQuery({ queryKey: qk.categories.list(), queryFn: fetchAllCategories });

/** Stock toggle goes over the socket; the cache is updated by useRealtimeSync on 'menu:stockout'. */
export function useToggleStockout() {
  const { socket } = useSocket();
  return useMutation({
    mutationFn: (menuItemId) => emitToggleStockout(socket, menuItemId),
    onError: (err) => toast.error(err.message),
  });
}

/** vars: { id?, payload, imageFile? }. No id = create. Invalidating ['menu'] also refreshes the POS menus. */
export function useSaveMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload, imageFile }) =>
      id ? updateMenuItem(id, payload, imageFile) : createMenuItem(payload, imageFile),
    onSuccess: (res, { id }) =>
      toast.success(res.data?.message || (id ? 'Item updated successfully' : 'Item added successfully')),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving item')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.menu.all }),
  });
}

/** The server answers "deleted" or "deactivated" (when past orders still use the item). */
export function useDeleteMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeMenuItem,
    onSuccess: (res) => toast.success(res.data?.message || 'Item deleted successfully'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting item')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.menu.all }),
  });
}

// Items carry category_name, so category changes refresh both domains.
const invalidateCategoryData = (queryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: qk.categories.all }),
    queryClient.invalidateQueries({ queryKey: qk.menu.all }),
  ]);

/** vars: { id?, payload }. No id = create. */
export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? updateCategory(id, payload) : createCategory(payload)),
    onSuccess: (res, { id }) =>
      toast.success(res.data?.message || (id ? 'Category updated successfully' : 'Category added successfully')),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving category')),
    onSettled: () => invalidateCategoryData(queryClient),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeCategory,
    onSuccess: (res) => toast.success(res.data?.message || 'Category deleted successfully'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting category')),
    onSettled: () => invalidateCategoryData(queryClient),
  });
}
