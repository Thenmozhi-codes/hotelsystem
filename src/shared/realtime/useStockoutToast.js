import { toast } from 'sonner';
import { useSocketEvent } from './useSocketEvent';

/** "X is now out of stock / back in stock" toast, for any screen that shows the menu. */
export function useStockoutToast() {
  useSocketEvent('menu:stockout', (data) => {
    toast.info(data.isAvailable ? `${data.itemName} is back in stock` : `${data.itemName} is now out of stock`);
  });
}
