import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { createRow, listRows, removeRow, updateRow } from './api';

export const useRows = (resource) => useQuery({ queryKey: ['admin', resource], queryFn: () => listRows(resource) });

/** Save (create when there is no id, otherwise update). vars: { id?, payload }. */
export function useSaveRow(resource, label) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? updateRow(resource, id, payload) : createRow(resource, payload)),
    onSuccess: (_row, { id }) => toast.success(id ? `${label} updated` : `${label} added`),
    onError: (err) => toast.error(apiErrorMessage(err, `Could not save ${label.toLowerCase()}`)),
    // Stock balances and the purchase report are derived from these lists, so refresh all admin lists.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useDeleteRow(resource, label) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => removeRow(resource, id),
    onSuccess: () => toast.success(`${label} deleted`),
    onError: (err) => toast.error(apiErrorMessage(err, `Could not delete ${label.toLowerCase()}`)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}
