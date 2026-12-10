import { ListFilter, Search, Tag } from 'lucide-react';

const tabClass = (active) =>
  `flex items-center cursor-pointer justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-all flex-1 sm:flex-none ${active ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;

export default function MenuToolbar({ tab, onTab, search, onSearch, categoryFilter, onCategoryFilter, categories, hideTabs = false }) {
  return (
    <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="search"
            placeholder={tab === 'items' ? 'Search items by name or code...' : 'Search categories...'}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary outline-none text-sm transition-colors"
          />
        </div>
        {tab === 'items' && (
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-primary transition-colors min-w-[160px]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}
