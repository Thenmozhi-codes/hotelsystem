import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '../../contexts/SocketContext';
import { qk } from '../lib/queryKeys';
import { subscribe } from './socketBus';

const isServed = (kot) => kot?.status === 'served';

/**
 * The ONE place where socket events are mapped onto the Query cache.
 * Pages just read data with useQuery and never register cache-sync listeners.
 * UI side effects (toasts, sounds) stay in features / layouts.
 *
 * Mount once, inside <QueryClientProvider> and <SocketProvider>.
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const invalidate = (...keys) => () => keys.forEach((key) => queryClient.invalidateQueries({ queryKey: key }));

    // Lock changes arrive in bursts while servers tap tables: patch the list, don't refetch it.
    const patchTable = (tableId, patch) =>
      queryClient.setQueriesData({ queryKey: qk.tables.all }, (prev) =>
        Array.isArray(prev) ? prev.map((t) => (t.id === tableId ? { ...t, ...patch } : t)) : prev
      );

    const handlers = {
      // ── KOTs ──
      'kot:generated': invalidate(qk.kots.all, qk.dashboard.all),
      'kot:status_changed': invalidate(qk.kots.all, qk.orders.all, qk.dashboard.all),
      'order:cancelled': invalidate(qk.kots.all, qk.orders.all, qk.dashboard.all),
      // Server sends the full updated KOT, so patch the cache without a refetch
      'kot:item_status_changed': (data) => {
        queryClient.invalidateQueries({ queryKey: qk.orders.all });
        if (!data?.kot) {
          queryClient.invalidateQueries({ queryKey: qk.kots.all });
          return;
        }
        queryClient.setQueryData(qk.kots.active(), (prev) =>
          Array.isArray(prev)
            ? prev.map((k) => (k.id === data.kotId ? data.kot : k)).filter((k) => !isServed(k))
            : prev
        );
      },

      // ── Menu stock ──
      'menu:stockout': (data) => {
        queryClient.setQueriesData({ queryKey: qk.menu.all }, (prev) =>
          Array.isArray(prev)
            ? prev.map((i) => (i.id === data?.menuItemId ? { ...i, is_available: data.isAvailable } : i))
            : prev
        );
      },

      // ── Domains with no Query consumers yet. Pre-wired so that migrating a
      //    page later only needs useQuery with the matching key. ──
      'table:opened': invalidate(qk.tables.all),
      'table:closed': invalidate(qk.tables.all),
      'table:merged': invalidate(qk.tables.all),
      'table:transferred': invalidate(qk.tables.all),
      'table:status_changed': invalidate(qk.tables.all),
      'table:locked': (data) => patchTable(data?.tableId, {
        is_locked: true,
        lock_holder_id: data?.lockedBy?.id,
        locked_by_name: data?.lockedBy?.fullName,
      }),
      'table:unlocked': (data) => patchTable(data?.tableId, {
        is_locked: false,
        lock_holder_id: null,
        locked_by_name: null,
      }),
      'table:group_created': invalidate(qk.tables.all),
      'table:group_dissolved': invalidate(qk.tables.all),
      'order:created': invalidate(qk.orders.all, qk.dashboard.all),
      'order:updated': invalidate(qk.orders.all),
      'order:items_added': invalidate(qk.orders.all),
      'bill:generated': invalidate(qk.billing.all, qk.dashboard.all),
      'payment:received': invalidate(qk.billing.all, qk.dashboard.all),
    };

    const unsubscribers = Object.entries(handlers).map(([event, fn]) => subscribe(socket, event, fn));

    // Events missed while offline: when the socket reconnects, refetch everything active.
    const onReconnect = () => queryClient.invalidateQueries();
    socket.io.on('reconnect', onReconnect);

    return () => {
      unsubscribers.forEach((off) => off());
      socket.io.off('reconnect', onReconnect);
    };
  }, [socket, queryClient]);
}
