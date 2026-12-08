import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { qk } from '../../shared/lib/queryKeys';
import { useActiveMenu } from '../menu/hooks';
import { useStockoutToast } from '../../shared/realtime/useStockoutToast';
import {
  fetchActiveKots,
  patchItemStatus,
  patchKotStatus,
} from './api';
import { applyItemStatus } from './utils';

export const useActiveKots = () =>
  useQuery({ queryKey: qk.kots.active(), queryFn: fetchActiveKots });

export const useKitchenMenu = (enabled) => useActiveMenu(enabled);

/** Bulk KOT status change (Start All / All Ready / Pick Up). */
export function useUpdateKotStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchKotStatus,
    onError: () => toast.error('Failed to update KOT status'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.kots.all }),
  });
}

/** Single item status change, applied optimistically and rolled back on error. */
export function useUpdateItemStatus() {
  const queryClient = useQueryClient();
  const key = qk.kots.active();
  return useMutation({
    mutationFn: patchItemStatus,
    onMutate: async ({ kotId, itemId, status }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      if (previous) queryClient.setQueryData(key, applyItemStatus(previous, kotId, itemId, status));
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
      toast.error('Failed to update item status');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.kots.all }),
  });
}

/**
 * Kitchen-only side effects. The new-KOT bell/toast is owned by POSLayout
 * (it was previously fired twice: once there and once in this page).
 */
export function useKitchenAlerts() {
  useStockoutToast();
}
