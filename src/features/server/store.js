import { create } from 'zustand';
import { useCartStore } from '../cart/store';

const initial = {
  view: 'tables', // 'tables' | 'order' | 'orders' | 'billing' (billing = the cashier's payment screen)
  mode: 'dinein', // 'dinein' | 'takeaway'
  tableView: 'grid', // 'grid' | 'list'
  selectedTableId: null,
  activeOrderId: null, // existing order we are appending to (null = new order)
  billingOrderId: null, // order being paid while view === 'billing'
  activeCategory: 'all',
  searchQuery: '',
  tableQuery: '', // table search on the Tables screen (typed in the header on phones)
  isCartOpen: false,
  paletteOpen: false, // Ctrl+K quick add
  ordersOpen: false, // Open orders panel
  editingPrice: null, // { itemId, currentPrice }
  priceInput: '',
  confirmDeleteId: null,
};

/** Client-only UI state of the server POS. Server data lives in React Query. */
export const useServerStore = create((set) => ({
  ...initial,

  setMode: (mode) => set({ mode }),
  setTableView: (tableView) => set({ tableView }),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setTableQuery: (tableQuery) => set({ tableQuery }),
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  setOrdersOpen: (ordersOpen) => set({ ordersOpen }),

  openTable: (tableId, orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: tableId, activeOrderId: orderId ?? null, ordersOpen: false });
  },

  /** orderId = open an existing takeaway order, omit for a new one */
  openTakeaway: (orderId) => {
    useCartStore.getState().clear();
    set({ view: 'order', selectedTableId: null, activeOrderId: orderId ?? null, ordersOpen: false });
  },

  /** Cashier: go straight to the payment screen of an order. The cart is cleared (new items were already sent). */
  openBilling: (orderId) => {
    useCartStore.getState().clear();
    set({
      view: 'billing',
      billingOrderId: orderId,
      activeOrderId: null,
      ordersOpen: false,
      paletteOpen: false,
      isCartOpen: false,
      editingPrice: null,
      priceInput: '',
      confirmDeleteId: null,
    });
  },

  /** Open the active-orders screen from the dock or the F4 shortcut. */
  openOrders: () => {
    useCartStore.getState().clear();
    set({
      view: 'orders',
      selectedTableId: null,
      activeOrderId: null,
      billingOrderId: null,
      isCartOpen: false,
      paletteOpen: false,
      ordersOpen: false,
      editingPrice: null,
      priceInput: '',
      confirmDeleteId: null,
    });
  },

  backToTables: () => {
    useCartStore.getState().clear();
    set({
      view: 'tables',
      ordersOpen: false,
      selectedTableId: null,
      activeOrderId: null,
      billingOrderId: null,
      isCartOpen: false,
      paletteOpen: false,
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
