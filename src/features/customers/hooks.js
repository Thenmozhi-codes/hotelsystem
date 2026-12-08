import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import { createCustomer, fetchCustomers, updateCustomer } from './api';
export const useCustomers = (search = '') => useQuery({ queryKey: qk.customers.list(search), queryFn: () => fetchCustomers(search), staleTime: 30_000 });
export function useSaveCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => id ? updateCustomer(id, payload) : createCustomer(payload),
    onSuccess: (_data, variables) => toast.success(variables.id ? 'Customer updated successfully' : 'Customer added successfully'),
    onError: (error) => toast.error(apiErrorMessage(error, 'Unable to save customer')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.customers.all }),
  });
}
