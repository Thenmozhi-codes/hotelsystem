import { useCallback, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import { ChefHat, Package, Volume2, VolumeX } from 'lucide-react';
import { useNow } from '../../shared/hooks/useNow';
import KotColumn from './components/KotColumn';
import StockModal from './components/StockModal';
import { useActiveKots, useKitchenAlerts, useUpdateItemStatus, useUpdateKotStatus } from './hooks';
import { useKitchenStore } from './store';
import { COLUMNS, groupKotsByStatus } from './utils';

export default function KitchenPage() {
  const { data: kots = [], isPending, isError, refetch } = useActiveKots();
  const openStockModal = useKitchenStore((s) => s.openStockModal);
  const soundOn = useKitchenStore((s) => s.soundOn);
  const toggleSound = useKitchenStore((s) => s.toggleSound);
  const now = useNow(1000);

  useKitchenAlerts();

  const { mutate: updateItem, mutateAsync: updateItemAsync } = useUpdateItemStatus();
  const { mutate: updateKot } = useUpdateKotStatus();
  const kotsRef = useRef(kots);
  kotsRef.current = kots;

  // 5-second Undo: put each changed item back to the status it had before the tap.
  const offerUndo = useCallback((message, kotId, before) => {
    toast(message, {
      duration: 5000,
      action: {
        label: 'Undo',
        onClick: async () => {
          try {
            for (const i of before) await updateItemAsync({ kotId, itemId: i.id, status: i.status });
          } catch {
            // the hook already shows the error toast
          }
        },
      },
    });
  }, [updateItemAsync]);

  const onItemStatus = useCallback((vars) => {
    const item = kotsRef.current.find((k) => k.id === vars.kotId)?.items.find((i) => i.id === vars.itemId);
    updateItem(vars, { onSuccess: () => item && offerUndo(`${item.item_name}: ${vars.status}`, vars.kotId, [item]) });
  }, [updateItem, offerUndo]);

  const onKotStatus = useCallback((vars) => {
    const kot = kotsRef.current.find((k) => k.id === vars.kotId);
    updateKot(vars, { onSuccess: () => kot && offerUndo(`${kot.table_no || 'Takeaway'}: all ${vars.status}`, kot.id, kot.items) });
  }, [updateKot, offerUndo]);

  const grouped = useMemo(() => groupKotsByStatus(kots), [kots]);

  // Everything still to cook, biggest quantity first: the cook sees what to batch together.
  const toCook = useMemo(() => {
    const totals = {};
    kots.flatMap((kot) => kot.items)
      .filter((i) => ['pending', 'preparing'].includes(i.status))
      .forEach((i) => { totals[i.item_name] = (totals[i.item_name] || 0) + Number(i.quantity); });
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [kots]);

  if (isPending) return <div className="flex h-full items-center justify-center bg-slate-900 p-8 text-lg font-semibold text-slate-300">Loading kitchen display…</div>;

  if (isError) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-900 p-8 text-center text-lg text-slate-300">
        Couldn't load the kitchen queue.{' '}
        <button onClick={() => refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-slate-900 p-4">
      <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-white">
          <ChefHat size={28} className="text-orange-400" /> Kitchen
        </h1>
        <div aria-label="To cook" className="order-last flex w-full items-center gap-2 overflow-x-auto md:order-none md:w-auto md:min-w-0 md:flex-1">
          {toCook.map(([name, qty]) => (
            <span key={name} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/10 py-1 pl-3 pr-1 text-base font-bold text-white">
              {name}
              <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-orange-500 px-2 font-extrabold tabular-nums">{qty}</span>
            </span>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`flex h-12 cursor-pointer items-center gap-2 rounded-xl border px-4 font-bold active:scale-95 ${soundOn ? 'border-white/20 bg-white/10 text-white' : 'border-red-400/60 bg-red-500/15 text-red-200'}`}
          >
            {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Muted'}</span>
          </button>
          <button
            onClick={openStockModal}
            className="flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-white px-5 font-bold text-slate-800 shadow-sm transition-colors hover:bg-orange-50 active:scale-95"
          >
            <Package size={20} /> Manage Stock
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto pb-8 md:grid-cols-3 md:overflow-hidden md:pb-0">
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
