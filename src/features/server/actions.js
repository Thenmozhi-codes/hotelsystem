import { useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useCartStore } from '../cart/store';
import { qk } from '../../shared/lib/queryKeys';
import { confirmAction } from '../../shared/ui/touch/confirm';
import { useServerStore } from './store';

/** True when it is fine to leave the order screen (empty cart, or the waiter agrees to drop it). */
const canLeaveOrder = async () => {
  const view = useServerStore.getState().view;
  const items = useCartStore.getState().items;
  return view !== 'order' || items.length === 0 || confirmAction({ title: 'Discard the items in the cart?', message: 'They have not been sent to the kitchen.', confirmLabel: 'Discard' });
};

/** Every navigation action of the server POS, shared by the header, the dock and the F-keys. */
export function useServerActions() {
  const queryClient = useQueryClient();

  return useMemo(() => {
    const st = () => useServerStore.getState();
    const toTables = async (nextMode) => {
      if (!(await canLeaveOrder())) return;
      st().backToTables();
      st().setMode(nextMode);
      queryClient.invalidateQueries({ queryKey: qk.tables.all });
    };
    return {
      home: () => toTables('dinein'),
      tables: () => toTables('dinein'),
      takeaway: () => toTables('takeaway'),
      newTakeaway: async () => {
        if (!(await canLeaveOrder())) return;
        st().setMode('takeaway');
        st().openTakeaway();
      },
      back: async () => { if (await canLeaveOrder()) st().backToTables(); },
      search: () => st().view === 'order' && st().setPaletteOpen(true),
      orders: async () => { if (await canLeaveOrder()) st().openOrders(); },
      refresh: () => { queryClient.invalidateQueries(); toast.success('Refreshed'); },
      fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()),
    };
  }, [queryClient]);
}

/** F-key shortcuts. preventDefault so the browser's own F1 help / F3 find stay out of the way. */
export function useServerHotkeys(actions) {
  useEffect(() => {
    const onKey = (e) => {
      const map = { F1: actions.home, F2: actions.tables, F3: actions.takeaway, F4: actions.orders };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); actions.search(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [actions]);
}
