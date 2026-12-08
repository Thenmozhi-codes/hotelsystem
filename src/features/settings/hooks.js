import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import { createPrinter, deletePrinter, fetchPrinters, fetchSettings, postTestPrint, putSettings, updatePrinter } from './api';

export const useSettings = () => useQuery({ queryKey: qk.settings.list(), queryFn: fetchSettings });
export const usePrinters = () => useQuery({ queryKey: qk.printers.list(), queryFn: fetchPrinters });

export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: putSettings,
    onSuccess: () => toast.success('Settings saved successfully!'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving settings')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.settings.all }),
  });
}

/** vars: printerId. */
export function useTestPrint() {
  return useMutation({
    mutationFn: postTestPrint,
    onSuccess: (res) => toast.success(res.data?.message || 'Test print sent'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Failed to send test print')),
  });
}

/** vars: { id?, payload }. No id = create. */
export function useSavePrinter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? updatePrinter(id, payload) : createPrinter(payload)),
    onSuccess: (res, { id }) => toast.success(res.data?.message || (id ? 'Printer updated successfully' : 'Printer added successfully')),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving printer')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.printers.all }),
  });
}

export function useDeletePrinter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePrinter,
    onSuccess: (res) => toast.success(res.data?.message || 'Printer deleted successfully'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting printer')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.printers.all }),
  });
}
