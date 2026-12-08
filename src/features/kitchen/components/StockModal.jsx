import { useMemo } from 'react';
import { ChefHat, Search, X } from 'lucide-react';
import { getImageUrl } from '../../../utils/imageUrl';
import { useKitchenStore } from '../store';
import { useToggleStockout } from '../../menu/hooks';
import { useKitchenMenu } from '../hooks';

function StockItemCard({ item, onToggle }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md">
      <div className="h-28 sm:h-32 bg-slate-100 w-full relative shrink-0">
        {item.image ? (
          <img
            src={getImageUrl(item.image)}
            alt={item.item_name}
            className={`w-full h-full object-cover ${!item.is_available ? 'opacity-50 grayscale' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ChefHat size={32} />
          </div>
        )}
        {!item.is_available && (
          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center backdrop-blur-[1px]">
            <span className="bg-danger text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <div className="flex-1">
          <p className="text-[10px] text-slate-400 font-mono mb-0.5">{item.item_code}</p>
          <h4 className="font-bold text-sm text-slate-800 line-clamp-2 leading-tight">{item.item_name}</h4>
          <p className="text-xs font-semibold text-primary mt-1">₹{parseFloat(item.dine_in_price || 0).toFixed(2)}</p>
        </div>
        <button
          onClick={() => onToggle(item.id)}
          className={`mt-3 w-full py-2 rounded-lg text-xs font-bold transition-all active:scale-95 border-2 ${
            item.is_available
              ? 'bg-danger/10 text-danger border-danger/20 hover:bg-danger/20 hover:border-danger'
              : 'bg-success text-white border-success shadow-md shadow-success/20 hover:bg-green-600'
          }`}
        >
          {item.is_available ? 'Mark Out of Stock' : 'Mark In Stock'}
        </button>
      </div>
    </div>
  );
}

export default function StockModal() {
  const open = useKitchenStore((s) => s.stockModalOpen);
  const search = useKitchenStore((s) => s.stockSearch);
  const setSearch = useKitchenStore((s) => s.setStockSearch);
  const close = useKitchenStore((s) => s.closeStockModal);

  const { data: menu = [], isPending, isError, refetch } = useKitchenMenu(open);
  const toggle = useToggleStockout();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menu;
    return menu.filter(
      (i) => i.item_name.toLowerCase().includes(q) || i.item_code.toLowerCase().includes(q)
    );
  }, [menu, search]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex flex-col max-h-[85vh]">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-2xl shrink-0">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <ChefHat size={24} className="text-primary" /> Manage Stock
          </h2>
          <button onClick={close} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
          {isPending ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
            </div>
          ) : isError ? (
            <div className="text-center py-12 text-slate-500">
              Failed to load menu items.{' '}
              <button onClick={() => refetch()} className="text-primary font-bold underline">Retry</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <StockItemCard key={item.id} item={item} onToggle={toggle.mutate} />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-400 font-medium">No items found</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
