import { create } from 'zustand';
import { getUnitPrice } from '../menu/utils';
import { cartTotal } from './utils';

/**
 * The order cart (items not yet sent to the kitchen). Client-only state.
 * Shared by every screen that takes orders (server POS, cashier take-order).
 */
export const useCartStore = create((set) => ({
  items: [],

  addItem: (menuItem, mode) =>
    set((state) => {
      const existing = state.items.find((i) => i.menu_item_id === menuItem.id);
      if (existing) {
        return {
          items: state.items.map((i) => (i.menu_item_id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i)),
        };
      }
      return {
        items: [
          ...state.items,
          {
            menu_item_id: menuItem.id,
            item_name: menuItem.item_name,
            price: getUnitPrice(menuItem, mode),
            quantity: 1,
            special_instructions: '',
          },
        ],
      };
    }),

  changeQuantity: (menuItemId, delta) =>
    set((state) => ({
      items: state.items
        .map((i) => (i.menu_item_id === menuItemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    })),

  removeItem: (menuItemId) =>
    set((state) => ({ items: state.items.filter((i) => i.menu_item_id !== menuItemId) })),

  setInstructions: (menuItemId, special_instructions) =>
    set((state) => ({
      items: state.items.map((i) => (i.menu_item_id === menuItemId ? { ...i, special_instructions } : i)),
    })),

  clear: () => set({ items: [] }),
}));

// Selectors (primitives, so components only re-render when their value changes)
export const selectCartTotal = (s) => cartTotal(s.items);
export const selectCartCount = (s) => s.items.length;
export const selectQuantityOf = (menuItemId) => (s) =>
  s.items.find((i) => i.menu_item_id === menuItemId)?.quantity ?? 0;
