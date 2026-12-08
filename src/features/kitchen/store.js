import { create } from 'zustand';

/** Client-only UI state for the kitchen screen (server data lives in React Query). */
export const useKitchenStore = create((set) => ({
  stockModalOpen: false,
  stockSearch: '',
  openStockModal: () => set({ stockModalOpen: true }),
  closeStockModal: () => set({ stockModalOpen: false, stockSearch: '' }),
  setStockSearch: (stockSearch) => set({ stockSearch }),
}));
