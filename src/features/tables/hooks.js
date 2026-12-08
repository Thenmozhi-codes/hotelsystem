import { useCallback, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useSocket } from '../../contexts/SocketContext';
import { apiErrorMessage } from '../../shared/lib/errors';
import { qk } from '../../shared/lib/queryKeys';
import { createTable, emitLockTable, fetchTables, removeTable, updateTable } from './api';
import { sortTables } from './utils';

export const useTables = () =>
  useQuery({ queryKey: qk.tables.list(), queryFn: fetchTables, select: sortTables });

/** Admin list: keeps the server's order (floor, then table number). Shares the cache with useTables. */
export const useAdminTables = () => useQuery({ queryKey: qk.tables.list(), queryFn: fetchTables });

/** vars: { id?, payload }. No id = create. */
export function useSaveTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => (id ? updateTable(id, payload) : createTable(payload)),
    onSuccess: (res, { id }) =>
      toast.success(res.data?.message || (id ? 'Table updated successfully' : 'Table created successfully')),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error saving table')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.tables.all }),
  });
}

/** The server answers "Table deleted successfully" or "Table deactivated" (when past orders still use it). */
export function useDeleteTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeTable,
    onSuccess: (res) => toast.success(res.data?.message || 'Table deleted'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Error deleting table')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.tables.all }),
  });
}

/**
 * Table locking over the socket.
 * - returns lockTable(id) -> Promise<boolean> (toasts on failure)
 * - releases the lock automatically when `selectedTableId` changes or the page unmounts
 */
export function useTableLock(selectedTableId) {
  const { socket } = useSocket();

  const lockTable = useCallback(
    async (tableId) => {
      try {
        await emitLockTable(socket, tableId);
        return true;
      } catch (err) {
        toast.error(err.message || 'Failed to lock table');
        return false;
      }
    },
    [socket]
  );

  useEffect(() => {
    if (!selectedTableId || !socket) return;
    return () => {
      socket.emit('unlock:table', selectedTableId);
    };
  }, [selectedTableId, socket]);

  return lockTable;
}
