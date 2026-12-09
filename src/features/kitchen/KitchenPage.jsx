import { useCallback, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import { ChefHat, Package, Volume2, VolumeX } from 'lucide-react';
import { useNow } from '../../shared/hooks/useNow';
import KotColumn from './components/KotColumn';
import StockModal from './components/StockModal';
import { useActiveKots, useKitchenAlerts, useUpdateItemStatus, useUpdateKotStatus } from './hooks';
import { useKitchenStore } from './store';
import { groupKotsByStatus } from './utils';

// The three stages, left to right. Colour is only the dot next to each title.
const STAGES = [
  { status: 'pending', title: 'New orders', empty: 'No new orders', dot: 'bg-slate-400' },
  { status: 'preparing', title: 'Preparing', empty: 'Nothing in prep', dot: 'bg-st-occupied' },
  { status: 'ready', title: 'Ready to serve', empty: 'Nothing waiting for pickup', dot: 'bg-st-free' },
];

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

  if (isPending) return <div className="flex h-full items-center justify-center bg-slate-50 p-8 text-lg font-semibold text-slate-500">Loading kitchen display…</div>;

  if (isError) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50 p-8 text-center text-lg text-slate-600">
        Couldn't load the kitchen queue.{' '}
        <button onClick={() => refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  const toolBtn = 'flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors active:scale-95';

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-slate-50 p-4">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <ChefHat size={26} className="text-slate-400" /> Kitchen
        </h1>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`${toolBtn} ${soundOn ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : 'border-danger/40 bg-danger/10 text-danger'}`}
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Muted'}</span>
          </button>
          <button type="button" onClick={openStockModal} className={`${toolBtn} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
            <Package size={18} /> Manage stock
          </button>
        </div>
      </div>

      {toCook.length > 0 && (
        <div aria-label="To cook" className="mt-3 flex shrink-0 items-center gap-2 overflow-x-auto pb-0.5">
          <span className="shrink-0 text-sm font-semibold text-slate-500">To cook</span>
          {toCook.map(([name, qty]) => (
            <span key={name} className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white py-1 pl-3 pr-1.5 text-[15px] font-semibold text-slate-800">
              {name}
              <span className="flex h-7 min-w-7 items-center justify-center rounded-md bg-slate-900 px-1.5 text-sm font-semibold tabular-nums text-white">{qty}</span>
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto pb-4 md:grid-cols-3 md:overflow-hidden md:pb-0">
        {STAGES.map((column) => (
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
