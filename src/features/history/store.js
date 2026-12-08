import { create } from 'zustand';

const initial = { search: '', page: 1, selectedInvoiceId: null };

/** Client-only UI state of the invoice history screen (server data lives in React Query). */
export const useHistoryStore = create((set) => ({
  ...initial,
  // A new search always starts from page 1 (no effect needed to "reset" it).
  setSearch: (search) => set({ search, page: 1 }),
  setPage: (page) => set({ page }),
  openInvoice: (selectedInvoiceId) => set({ selectedInvoiceId }),
  closeInvoice: () => set({ selectedInvoiceId: null }),
  reset: () => set(initial),
}));
