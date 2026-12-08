import { create } from 'zustand';
import { useCartStore } from '../cart/store';

const initial = {
  view: 'tables', // 'tables' | 'order'
  mode: 'dinein', // 'dinein' | 'takeaway'
  selectedTableId: null,
  activeOrderId: null, // existing order we are appending to (null = new order)
  activeCategory: 'all',
  searchQuery: '',
  isCartOpen: false,
  editingPrice: null, // { itemId, currentPrice }
  priceInput: '',
  confirmDeleteId: null,
};

/** Client-only UI state of the server POS. Server data lives in React Query. */
export const useServerStore = create((set) => ({
  ...initial,

  setMode: (mode) => set({ mode }),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCartOpen: (isCartOpen) => set({ isCartOpen }),

  openTable: (tableId, orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: tableId, activeOrderId: orderId ?? null });
  },

  /** orderId = open an existing takeaway order, omit for a new one */
  openTakeaway: (orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: null, activeOrderId: orderId ?? null });
  },

  backToTables: () => {
    useCartStore.getState().clear();
    set({
      view: 'tables',
      selectedTableId: null,
      activeOrderId: null,
      isCartOpen: false,
      editingPrice: null,
      priceInput: '',
      confirmDeleteId: null,
    });
  },

  startPriceEdit: (itemId, currentPrice) =>
    set({ editingPrice: { itemId, currentPrice }, priceInput: String(currentPrice) }),
  setPriceInput: (priceInput) => set({ priceInput }),
  cancelPriceEdit: () => set({ editingPrice: null, priceInput: '' }),

  askDelete: (confirmDeleteId) => set({ confirmDeleteId }),
  cancelDelete: () => set({ confirmDeleteId: null }),

  reset: () => {
    useCartStore.getState().clear();
    set(initial);
  },
}));
