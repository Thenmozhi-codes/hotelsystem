import { ListFilter, Search, Tag } from 'lucide-react';
import TouchSelect from '../../../shared/ui/touch/TouchSelect';

const tabClass = (active) =>
  `flex h-[var(--tap)] items-center cursor-pointer justify-center gap-2 px-6 rounded-lg text-base font-semibold transition-all flex-1 sm:flex-none ${active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 active:text-slate-800'}`;

export default function MenuToolbar({ tab, onTab, search, onSearch, categoryFilter, onCategoryFilter, categories, hideTabs = false }) {
  return (
    <div className="flex flex-col lg:flex-row lg:flex-wrap gap-4 justify-between items-start lg:items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
      {!hideTabs && <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-full sm:w-max overflow-x-auto">
        <button onClick={() => onTab('items')} className={tabClass(tab === 'items')}>
          <ListFilter size={18} /> Menu Items
        </button>
        <button onClick={() => onTab('categories')} className={tabClass(tab === 'categories')}>
          <Tag size={18} /> Categories
        </button>
      </div>}

      <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
        <div className="relative flex-1 sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="search"
            placeholder={tab === 'items' ? 'Search items by name or code...' : 'Search categories...'}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            enterKeyHint="search" className="min-h-[var(--tap)] w-full pl-11 pr-4 bg-slate-50 border border-slate-300 rounded-xl focus:border-primary outline-none text-base transition-colors"
          />
        </div>
      </div>

      {tab === 'items' && (
        <TouchSelect
          title="Category"
          className="w-full lg:basis-full"
          value={categoryFilter}
          onChange={onCategoryFilter}
          options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.id.toString(), label: c.name }))]}
        />
      )}
    </div>
  );
}
