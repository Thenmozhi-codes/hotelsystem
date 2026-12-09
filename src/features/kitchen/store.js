import { create } from 'zustand';

const SOUND_KEY = 'kitchenSound';
const readSound = () => {
  try { return localStorage.getItem(SOUND_KEY) !== '0'; } catch { return true; }
};

/** Client-only UI state for the kitchen screen (server data lives in React Query). */
export const useKitchenStore = create((set, get) => ({
  stockModalOpen: false,
  stockSearch: '',
  soundOn: readSound(),
  openStockModal: () => set({ stockModalOpen: true }),
  closeStockModal: () => set({ stockModalOpen: false, stockSearch: '' }),
  setStockSearch: (stockSearch) => set({ stockSearch }),
  toggleSound: () => {
    const soundOn = !get().soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch { /* storage blocked: keep it in memory */ }
    set({ soundOn });
  },
}));
