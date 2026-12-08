import { create } from 'zustand';

/** Client-only UI state of the staff screen. editingId: null (closed) | 'new' | a user id. */
export const useUsersStore = create((set) => ({
  editingId: null,
  openCreate: () => set({ editingId: 'new' }),
  openEdit: (editingId) => set({ editingId }),
  closeForm: () => set({ editingId: null }),
}));
