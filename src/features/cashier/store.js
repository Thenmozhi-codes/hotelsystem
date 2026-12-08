import { create } from 'zustand';
import { useCartStore } from '../cart/store';

const initial = {
  view: 'grid', // 'grid' | 'order' | 'billing'
  mode: 'dinein', // 'dinein' | 'takeaway'
  selectedTableId: null,
  activeOrderId: null, // existing order we are appending to (null = new order)
  billingOrderId: null,
  activeCategory: 'all',
  searchQuery: '',
};

/** Client-only UI state of the cashier take-order screen. Server data lives in React Query. */
export const useCashierStore = create((set) => ({
  ...initial,

  setMode: (mode) => set({ mode }),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  openTable: (tableId, orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: tableId, activeOrderId: orderId ?? null });
  },

  /** orderId = open an existing takeaway order, omit for a new one */
  openTakeaway: (orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: null, activeOrderId: orderId ?? null });
  },

  openBilling: (billingOrderId) => {
    useCartStore.getState().clear();
    set({ view: 'billing', selectedTableId: null, activeOrderId: null, billingOrderId });
  },

  backToGrid: () => {
    useCartStore.getState().clear();
    set({ view: 'grid', selectedTableId: null, activeOrderId: null, billingOrderId: null });
  },

  reset: () => {
    useCartStore.getState().clear();
    set(initial);
  },
}));
