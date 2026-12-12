import { tokenOf } from '../../shared/lib/takeawayToken';
import { useCallback, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ChefHat, Package, Volume2, VolumeX } from 'lucide-react';
import { useFluidRoot } from '../../shared/hooks/useFluidRoot';
import { useNow } from '../../shared/hooks/useNow';
import KotColumn from './components/KotColumn';
import StockModal from './components/StockModal';
import { dishEmoji } from './dishIcon';
import { useActiveKots, useKitchenAlerts, useUpdateItemStatus, useUpdateKotStatus } from './hooks';
import { useKitchenStore } from './store';
import { groupKotsByStatus } from './utils';

// The three stages, left to right. Colour is only the dot next to each title.
const STAGES = [
  { status: 'pending', title: 'New orders', short: 'New', empty: 'No new orders', dot: 'bg-slate-400' },
  { status: 'preparing', title: 'Preparing', short: 'Cooking', empty: 'Nothing in prep', dot: 'bg-st-occupied' },
  { status: 'ready', title: 'Ready to serve', short: 'Ready', empty: 'Nothing waiting for pickup', dot: 'bg-st-free' },
];

export default function KitchenPage() {
  useFluidRoot();
  const { data: kots = [], isPending, isError, refetch } = useActiveKots();
  const openStockModal = useKitchenStore((s) => s.openStockModal);
  const soundOn = useKitchenStore((s) => s.soundOn);
  const toggleSound = useKitchenStore((s) => s.toggleSound);
  const now = useNow(1000);
  const [stage, setStage] = useState('pending'); // which stage is shown below the lg breakpoint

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
    updateKot(vars, { onSuccess: () => kot && offerUndo(`${kot.table_no || tokenOf(kot) || 'Takeaway'}: all ${vars.status}`, kot.id, kot.items) });
  }, [updateKot, offerUndo]);

  // Tap a "To cook" tile: every waiting portion of that dish, on every ticket, starts cooking at once.
  const onBatchStart = useCallback(async (name) => {
    const targets = kotsRef.current.flatMap((kot) =>
      kot.items.filter((i) => i.item_name === name && i.status === 'pending').map((item) => ({ kotId: kot.id, item })));
    if (targets.length === 0) return;
    try {
      await Promise.all(targets.map(({ kotId, item }) => updateItemAsync({ kotId, itemId: item.id, status: 'preparing' })));
    } catch {
      return; // the hook already shows the error toast
    }
    toast(`${name}: started on ${targets.length} ${targets.length === 1 ? 'ticket' : 'tickets'}`, {
      duration: 5000,
      action: {
        label: 'Undo',
        onClick: async () => {
          try {
            await Promise.all(targets.map(({ kotId, item }) => updateItemAsync({ kotId, itemId: item.id, status: 'pending' })));
          } catch {
            // the hook already shows the error toast
          }
        },
      },
    });
  }, [updateItemAsync]);

  const grouped = useMemo(() => groupKotsByStatus(kots), [kots]);

  // Everything still to cook, biggest quantity first: the cook sees what to batch together.
  const toCook = useMemo(() => {
    const totals = {};
    kots.flatMap((kot) => kot.items)
      .filter((i) => ['pending', 'preparing'].includes(i.status))
      .forEach((i) => {
        const row = totals[i.item_name] || (totals[i.item_name] = { total: 0, pending: 0 });
        row.total += Number(i.quantity);
        if (i.status === 'pending') row.pending += Number(i.quantity);
      });
    return Object.entries(totals).sort((a, b) => b[1].total - a[1].total);
  }, [kots]);

  if (isPending) return <div className="flex h-full items-center justify-center bg-slate-50 p-8 text-lg font-semibold text-slate-500">Loading kitchen display…</div>;

  if (isError) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-50 p-8 text-center text-lg text-slate-600">
        Couldn't load the kitchen queue.&nbsp;
        <button onClick={() => refetch()} className="inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-slate-900 no-underline">Retry</button>
      </div>
    );
  }

  const toolBtn = 'flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-[background-color,transform] active:scale-95';

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-slate-50 p-3">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ChefHat size={22} className="text-slate-400" /> Kitchen
        </h1>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Sound on' : 'Muted'}
            className={`${toolBtn} ${soundOn ? 'border-slate-300 bg-white text-slate-700 active:bg-slate-100' : 'border-danger/40 bg-danger/10 text-danger'}`}
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Muted'}</span>
          </button>
          <button type="button" onClick={openStockModal} className={`${toolBtn} border-slate-300 bg-white text-slate-700 active:bg-slate-100`}>
            <Package size={18} /> Manage stock
          </button>
        </div>
      </div>

      {toCook.length > 0 && (
        <div aria-label="To cook" className="mt-2 flex shrink-0 items-center gap-2 overflow-x-auto overscroll-x-contain pb-1">
          <span className="shrink-0 text-xs font-semibold text-slate-500">To cook</span>
          {toCook.map(([name, { total, pending }]) => (
            <button
              key={name}
              type="button"
              disabled={pending === 0}
              onClick={() => onBatchStart(name)}
              className="flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white pl-2 pr-2 text-left transition-[background-color,transform] active:scale-95 active:bg-slate-100 disabled:cursor-default disabled:active:scale-100 disabled:active:bg-white"
            >
              <span className="text-xl" aria-hidden="true">{dishEmoji(name)}</span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap text-xs font-semibold leading-tight text-slate-900">{name}</span>
                <span className={`block whitespace-nowrap text-[11px] font-medium ${pending > 0 ? 'text-slate-500' : 'text-amber-700'}`}>{pending > 0 ? `Tap to start ${pending}` : 'All cooking'}</span>
              </span>
              <span className="flex h-8 min-w-8 items-center justify-center rounded-md bg-slate-900 px-2 text-sm font-bold tabular-nums text-white">{total}</span>
            </button>
          ))}
        </div>
      )}

      {/* Below lg: one stage at a time, picked here. From lg up all three stages show side by side. */}
      <div role="tablist" aria-label="Order stage" className="mt-3 grid shrink-0 grid-cols-3 gap-2 lg:hidden">
        {STAGES.map((s) => {
          const on = stage === s.status;
          return (
            <button
              key={s.status}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setStage(s.status)}
              className={`flex h-12 items-center justify-center gap-1.5 rounded-lg border-2 px-1.5 text-base font-semibold transition-colors sm:gap-2 sm:px-2 ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'}`}
            >
              <span className={`hidden h-3 w-3 shrink-0 rounded-full sm:block ${s.dot}`} aria-hidden="true" />
              <span className="truncate">{s.short}</span>
              <span className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-bold tabular-nums ${on ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'}`}>{grouped[s.status].length}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-2 pb-1 lg:grid-cols-3">
        {STAGES.map((column) => (
          <KotColumn
            key={column.status}
            column={column}
            kots={grouped[column.status]}
            active={stage === column.status}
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
