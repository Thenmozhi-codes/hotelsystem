import { QueryClient } from '@tanstack/react-query';

/**
 * One QueryClient for the whole app.
 *
 * POS data goes stale fast (orders, KOTs, tables), so we refetch on focus and
 * reconnect. Socket events patch/invalidate the cache on top of this
 * (see shared/realtime/useRealtimeSync.js).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});
