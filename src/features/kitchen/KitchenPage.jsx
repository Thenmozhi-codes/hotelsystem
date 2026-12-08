import { useCallback, useMemo } from 'react';
import { ChefHat } from 'lucide-react';
import { useNow } from '../../shared/hooks/useNow';
import KotColumn from './components/KotColumn';
import StockModal from './components/StockModal';
import { useActiveKots, useKitchenAlerts, useUpdateItemStatus, useUpdateKotStatus } from './hooks';
import { useKitchenStore } from './store';
import { COLUMNS, groupKotsByStatus } from './utils';

export default function KitchenPage() {
  const { data: kots = [], isPending, isError, refetch } = useActiveKots();
  const openStockModal = useKitchenStore((s) => s.openStockModal);
  const now = useNow(30_000);

  useKitchenAlerts();

  // mutate is referentially stable, so the memoized KotCards don't re-render needlessly
  const { mutate: updateItem } = useUpdateItemStatus();
  const { mutate: updateKot } = useUpdateKotStatus();
  const onItemStatus = useCallback((vars) => updateItem(vars), [updateItem]);
  const onKotStatus = useCallback((vars) => updateKot(vars), [updateKot]);

  const grouped = useMemo(() => groupKotsByStatus(kots), [kots]);

  if (isPending) return <div className="p-8 text-center">Loading Kitchen Display...</div>;

  if (isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load the kitchen queue.{' '}
        <button onClick={() => refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="p-4 h-full flex flex-col bg-slate-100 overflow-hidden relative">
      <div className="flex justify-between items-center mb-4 shrink-0">
        <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <ChefHat size={24} className="text-primary" /> Kitchen Display
        </h1>
        <button
          onClick={openStockModal}
          className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 font-bold hover:border-primary transition-colors active:scale-95"
        >
          Manage Stock
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full overflow-y-auto md:overflow-hidden pb-8 md:pb-0">
        {COLUMNS.map((column) => (
          <KotColumn
            key={column.status}
            column={column}
            kots={grouped[column.status]}
            now={now}
            onItemStatus={onItemStatus}
            onKotStatus={onKotStatus}
          />
        ))}
      </div>

      <StockModal />
    </div>
  );
}
