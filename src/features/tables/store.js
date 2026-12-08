import { create } from 'zustand';

/** Client-only UI state of the tables screen. editingId: null (closed) | 'new' | a table id. */
export const useTablesStore = create((set) => ({
  editingId: null,
  openCreate: () => set({ editingId: 'new' }),
  openEdit: (editingId) => set({ editingId }),
  closeForm: () => set({ editingId: null }),
}));
