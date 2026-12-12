import { useEffect } from 'react';
import { Plus } from 'lucide-react';
import { paginate } from '../../shared/lib/pagination';
import { useStockoutToast } from '../../shared/realtime/useStockoutToast';
import Pagination from '../../shared/ui/Pagination';
import Spinner from '../../shared/ui/Spinner';
import { confirmAction } from '../../shared/ui/touch/confirm';
import { confirmStockToggle } from '../cashier/components/confirmStockToggle';
import CategoryFormModal from './components/CategoryFormModal';
import CategoryTable from './components/CategoryTable';
import ItemFormModal from './components/ItemFormModal';
import ItemTable from './components/ItemTable';
import MenuToolbar from './components/MenuToolbar';
import {
  useAllCategories,
  useAllMenuItems,
  useDeleteCategory,
  useDeleteMenuItem,
  useToggleStockout,
} from './hooks';
import { useMenuStore } from './store';
import { ADMIN_ROWS_PER_PAGE, filterAdminItems, filterCategories } from './utils';

/** `fixedTab` shows only that list ('items' or 'categories'), e.g. the Department page is the categories list. */
export default function MenuPage({ fixedTab = null }) {
  const itemsQ = useAllMenuItems();
  const categoriesQ = useAllCategories();
  const toggleStock = useToggleStockout();
  const removeItem = useDeleteMenuItem();
  const removeCategory = useDeleteCategory();
  useStockoutToast(); // "X is now out of stock" toast, as on the other screens

  const { tab: storeTab, search, categoryFilter, page: requestedPage, itemEditingId, categoryEditingId } = useMenuStore();
  const tab = fixedTab ?? storeTab;
  const ui = useMenuStore.getState();

  // Leaving the page must not bring back a half-finished dialog, search or page next time.
  useEffect(() => () => useMenuStore.getState().reset(), []);

  if (itemsQ.isPending || categoriesQ.isPending) return <Spinner />;

  if (itemsQ.isError || categoriesQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load the menu.{' '}
        <button onClick={() => [itemsQ, categoriesQ].forEach((q) => q.isError && q.refetch())} className="text-primary font-bold underline">
          Retry
        </button>
      </div>
    );
  }

  const items = itemsQ.data;
  const categories = categoriesQ.data;

  const visible = tab === 'items' ? filterAdminItems(items, search, categoryFilter) : filterCategories(categories, search);
  const { page, totalPages, totalItems, start, rows } = paginate(visible, requestedPage, ADMIN_ROWS_PER_PAGE);

  const editingItem = typeof itemEditingId === 'number' ? items.find((i) => i.id === itemEditingId) : null;
  const itemFormOpen = itemEditingId === 'new' || !!editingItem;
  const editingCategory = typeof categoryEditingId === 'number' ? categories.find((c) => c.id === categoryEditingId) : null;
  const categoryFormOpen = categoryEditingId === 'new' || !!editingCategory;

  const handleDeleteItem = async (id) => {
    const item = items.find((i) => i.id === id);
    if (await confirmAction({ title: `Delete ${item?.item_name ?? 'this item'}?`, message: 'It will be removed from the menu.', confirmLabel: 'Delete' })) removeItem.mutate(id);
  };

  const handleDeleteCategory = async (id) => {
    const cat = categories.find((c) => c.id === id);
    if (await confirmAction({ title: `Delete ${cat?.name ?? 'this category'}?`, message: 'This will not work while the category still has items.', confirmLabel: 'Delete' })) removeCategory.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] font-semibold text-slate-900">{fixedTab === 'categories' ? 'Department' : fixedTab === 'items' ? 'Menu settings' : 'Menu Management'}</h1>
          <p className="text-base text-slate-500">{fixedTab === 'categories' ? 'Departments group your menu items (also called categories)' : 'Manage your categories and menu items'}</p>
        </div>
        <div className="flex gap-3">
          {fixedTab !== 'items' && <button
            onClick={() => ui.openCategoryForm('new')}
            className="bg-white cursor-pointer border border-slate-300 text-slate-800 active:bg-slate-100 h-[var(--tap)] px-5 text-base font-semibold rounded-xl flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            <span>{fixedTab === 'categories' ? 'Add department' : 'Add category'}</span>
          </button>}
          {fixedTab !== 'categories' && <button
            onClick={() => ui.openItemForm('new')}
            className="bg-accent text-slate-900 active:brightness-95 h-[var(--tap)] px-5 text-base font-semibold rounded-xl flex items-center gap-2 transition-[filter,transform] active:scale-[0.98] cursor-pointer"
          >
            <Plus size={20} />
            <span>Add item</span>
          </button>}
        </div>
      </div>

      <MenuToolbar
        tab={tab}
        onTab={ui.setTab}
        search={search}
        onSearch={ui.setSearch}
        categoryFilter={categoryFilter}
        onCategoryFilter={ui.setCategoryFilter}
        categories={categories}
        hideTabs={!!fixedTab}
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
        {tab === 'items' ? (
          <ItemTable
            items={rows}
            togglingId={toggleStock.isPending ? toggleStock.variables : null}
            deletingId={removeItem.isPending ? removeItem.variables : null}
            onToggle={(item) => confirmStockToggle(item, toggleStock.mutate)}
            onEdit={ui.openItemForm}
            onDelete={handleDeleteItem}
          />
        ) : (
          <CategoryTable
            categories={rows}
            deletingId={removeCategory.isPending ? removeCategory.variables : null}
            onEdit={ui.openCategoryForm}
            onDelete={handleDeleteCategory}
          />
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          start={start}
          pageSize={ADMIN_ROWS_PER_PAGE}
          onPage={ui.setPage}
        />
      </div>

      {itemFormOpen && (
        <ItemFormModal key={itemEditingId} item={editingItem} categories={categories} onClose={ui.closeItemForm} />
      )}
      {categoryFormOpen && (
        <CategoryFormModal key={categoryEditingId} category={editingCategory} onClose={ui.closeCategoryForm} />
      )}
    </div>
  );
}
