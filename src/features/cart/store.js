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
      const existing = state.items.find((i) => i.menu_item_id === menuItem.id && !i.special_instructions);
      if (existing) {
        return { items: state.items.map((i) => (i === existing ? { ...i, quantity: i.quantity + 1 } : i)) };
      }
      return {
        items: [
          ...state.items,
          {
            line_id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
            menu_item_id: menuItem.id,
            item_name: menuItem.item_name,
            price: getUnitPrice(menuItem, mode),
            quantity: 1,
            special_instructions: '',
          },
        ],
      };
    }),

  changeQuantity: (lineId, delta) =>
    set((state) => ({
      items: state.items
        .map((i) => (i.line_id === lineId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    })),

  removeItem: (lineId) =>
    set((state) => ({ items: state.items.filter((i) => i.line_id !== lineId) })),

  setInstructions: (lineId, special_instructions) =>
    set((state) => ({
      items: state.items.map((i) => (i.line_id === lineId ? { ...i, special_instructions } : i)),
    })),

  /** Moves one unit onto its own line so it can carry a different note. */
  splitLine: (lineId) =>
    set((state) => ({
      items: state.items.flatMap((i) =>
        i.line_id === lineId && i.quantity > 1
          ? [{ ...i, quantity: i.quantity - 1 }, { ...i, quantity: 1, special_instructions: '', line_id: `${lineId}-${Date.now()}` }]
          : [i]
      ),
    })),

  clear: () => set({ items: [] }),
}));

// Selectors (primitives, so components only re-render when their value changes)
export const selectCartTotal = (s) => cartTotal(s.items);
export const selectCartCount = (s) => s.items.length;
export const selectQuantityOf = (menuItemId) => (s) =>
  s.items.reduce((sum, i) => (i.menu_item_id === menuItemId ? sum + i.quantity : sum), 0);
