import { create } from 'zustand';

const initial = {
  tab: 'items', // 'items' | 'categories'
  search: '',
  categoryFilter: 'all', // 'all' or a category id as text
  page: 1,
  itemEditingId: null, // null (closed) | 'new' | an item id
  categoryEditingId: null, // null (closed) | 'new' | a category id
};

/** Client-only UI state of the menu management screen. */
export const useMenuStore = create((set) => ({
  ...initial,
  // Switching tab starts that tab with a clean search / filter / first page.
  setTab: (tab) => set({ tab, search: '', categoryFilter: 'all', page: 1 }),
  setSearch: (search) => set({ search, page: 1 }),
  setCategoryFilter: (categoryFilter) => set({ categoryFilter, page: 1 }),
  setPage: (page) => set({ page }),
  openItemForm: (itemEditingId) => set({ itemEditingId }),
  closeItemForm: () => set({ itemEditingId: null }),
  openCategoryForm: (categoryEditingId) => set({ categoryEditingId }),
  closeCategoryForm: () => set({ categoryEditingId: null }),
  reset: () => set(initial),
}));
