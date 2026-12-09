import { memo } from 'react';
import { motion } from 'motion/react';
import { ChefHat, ChevronRight, Clock, CheckCheck, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { NOTE_ICONS } from '../../cart/utils';
import { ageTone, formatAge, getNextItemStatus } from '../utils';

const NEXT_BUTTON = {
  preparing: { cls: 'bg-amber-500 text-slate-900 hover:bg-amber-400', label: 'Start' },
  ready: { cls: 'bg-emerald-500 text-white hover:bg-emerald-400', label: 'Done' },
  served: { cls: 'bg-sky-500 text-white hover:bg-sky-400', label: 'Serve' },
};

const HEADER_TONE = {
  ok: 'bg-slate-600',
  warn: 'bg-amber-700',
  late: 'bg-red-700',
};

const BULK_BTN = 'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-lg font-extrabold shadow-md transition-transform active:scale-[0.98]';

function ItemRow({ kotId, item, onItemStatus }) {
  const next = getNextItemStatus(item.status);
  const notes = (item.special_instructions || '').split(',').map((n) => n.trim()).filter(Boolean);
  return (
    <li className="flex items-center gap-2 rounded-xl bg-slate-700/60 p-1.5 pl-3">
      <span className="min-w-[2.2rem] text-2xl font-extrabold tabular-nums text-orange-400">{item.quantity}×</span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-extrabold leading-tight text-white">{item.item_name}</p>
        {notes.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {notes.map((note) => (
              <span key={note} className="rounded-lg bg-red-600 px-2 py-0.5 text-sm font-bold text-white">{NOTE_ICONS[note] || '📝'} {note}</span>
            ))}
          </div>
        )}
      </div>
      {next && (
        <button
          onClick={() => onItemStatus({ kotId, itemId: item.id, status: next })}
          className={`h-12 min-w-[5rem] shrink-0 cursor-pointer rounded-xl px-4 text-base font-extrabold active:scale-90 ${NEXT_BUTTON[next].cls}`}
        >
          {NEXT_BUTTON[next].label}
        </button>
      )}
    </li>
  );
}

function BulkAction({ kot, columnStatus, onKotStatus }) {
  const allSame = kot.items.every((i) => i.status === kot.items[0]?.status);
  if (columnStatus === 'pending') {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'preparing' })} className={`${BULK_BTN} bg-amber-500 text-slate-900 hover:bg-amber-400`}>
        <ChefHat size={22} /> Start All <ChevronRight size={20} />
      </button>
    );
  }
  if (columnStatus === 'preparing' && allSame) {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'ready' })} className={`${BULK_BTN} bg-emerald-500 text-white hover:bg-emerald-400`}>
        All Ready <ChevronRight size={20} />
      </button>
    );
  }
  if (columnStatus === 'ready') {
    return (
      <button onClick={() => onKotStatus({ kotId: kot.id, status: 'served' })} className={`${BULK_BTN} bg-sky-500 text-white hover:bg-sky-400`}>
        <CheckCheck size={22} /> Picked Up
      </button>
    );
  }
  return null;
}

function KotCard({ kot, columnStatus, now, onItemStatus, onKotStatus }) {
  const ms = now - new Date(kot.created_at).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  const tone = ageTone(mins);
  const isNew = columnStatus === 'pending' && mins < 1;
  const dineIn = !!kot.table_no;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`shrink-0 overflow-hidden rounded-2xl bg-slate-800 shadow-lg ring-1 ${isNew ? 'ring-2 ring-red-400' : 'ring-white/10'}`}
    >
      <div className={`flex items-center justify-between gap-3 px-3 py-1.5 text-white ${HEADER_TONE[tone]}`}>
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-3xl font-extrabold leading-none">
            {dineIn ? <UtensilsCrossed size={26} className="shrink-0 opacity-80" /> : <ShoppingBag size={26} className="shrink-0 opacity-80" />}
            <span className="truncate">{dineIn ? kot.table_no : 'Takeaway'}</span>
            {isNew && <span className="rounded-md bg-white px-2 py-0.5 text-xs font-extrabold uppercase text-red-700">New</span>}
          </h3>
          <p className="truncate text-xs font-semibold text-white/85">{kot.kot_number} · {kot.waiter_name}{kot.group_table_nos ? ` · ${kot.group_table_nos}` : ''}</p>
        </div>
        <span className={`flex shrink-0 items-center gap-1.5 text-2xl font-extrabold tabular-nums ${tone === 'late' ? 'animate-pulse' : ''}`}>
          <Clock size={24} />{formatAge(ms)}
        </span>
      </div>
      <ul className="space-y-1.5 p-2">
        {kot.items.map((item) => <ItemRow key={item.id} kotId={kot.id} item={item} onItemStatus={onItemStatus} />)}
      </ul>
      <div className="px-2 pb-2">
        <BulkAction kot={kot} columnStatus={columnStatus} onKotStatus={onKotStatus} />
      </div>
    </motion.div>
  );
}

// Cards only re-render when their KOT, the clock tick or the (stable) handlers change.
export default memo(KotCard);
