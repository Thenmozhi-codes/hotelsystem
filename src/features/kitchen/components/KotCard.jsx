import { memo } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCheck, ChefHat, ChevronRight, Clock, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { NOTE_ICONS } from '../../cart/utils';
import { ageTone, formatAge, getNextItemStatus } from '../utils';

const NEXT_LABEL = { preparing: 'Start', ready: 'Done', served: 'Serve' };

/** Border around the whole ticket: how long it has waited. Ready tickets are green. */
const AGE_BORDER = { ok: 'border-slate-300', warn: 'border-st-occupied', late: 'border-danger' };
const AGE_TEXT = { ok: 'text-slate-500', warn: 'text-st-occupied', late: 'text-danger' };

const BULK_BTN = 'flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent text-base font-semibold text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98]';

function ItemRow({ kotId, item, onItemStatus }) {
  const next = getNextItemStatus(item.status);
  const notes = (item.special_instructions || '').split(',').map((n) => n.trim()).filter(Boolean);
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className="w-9 shrink-0 text-xl font-semibold leading-snug tabular-nums text-slate-900">{item.quantity}×</span>
      <div className="min-w-0 flex-1">
        <p className="text-[17px] font-semibold leading-snug text-slate-900">{item.item_name}</p>
        {notes.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {notes.map((note) => (
              <span key={note} className="rounded-md bg-danger/10 px-2 py-0.5 text-sm font-semibold text-danger">{NOTE_ICONS[note] || '📝'} {note}</span>
            ))}
          </div>
        )}
        {item.status === 'preparing' && (
          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-st-occupied"><span className="h-2 w-2 animate-pulse rounded-full bg-st-occupied" aria-hidden="true" />Cooking</p>
        )}
        {item.status === 'ready' && (
          <p className="mt-1 flex items-center gap-1 text-[13px] font-medium text-st-free"><Check size={14} strokeWidth={3} aria-hidden="true" />Ready</p>
        )}
      </div>
      {next && (
        <button
          type="button"
          onClick={() => onItemStatus({ kotId, itemId: item.id, status: next })}
          className="h-11 min-w-[4.5rem] shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 transition-colors hover:border-slate-900 active:scale-95"
        >
          {NEXT_LABEL[next]}
        </button>
      )}
    </li>
  );
}

/** The one loud button on a ticket: moves every item to the next stage. */
function BulkAction({ kot, onKotStatus }) {
  const allSame = kot.items.every((i) => i.status === kot.items[0]?.status);
  if (kot.status === 'pending') {
    return (
      <button type="button" onClick={() => onKotStatus({ kotId: kot.id, status: 'preparing' })} className={BULK_BTN}>
        <ChefHat size={20} /> Start all <ChevronRight size={18} />
      </button>
    );
  }
  if (kot.status === 'preparing' && allSame) {
    return (
      <button type="button" onClick={() => onKotStatus({ kotId: kot.id, status: 'ready' })} className={BULK_BTN}>
        All ready <ChevronRight size={18} />
      </button>
    );
  }
  if (kot.status === 'ready') {
    return (
      <button type="button" onClick={() => onKotStatus({ kotId: kot.id, status: 'served' })} className={BULK_BTN}>
        <CheckCheck size={20} /> Picked up
      </button>
    );
  }
  return null;
}

function KotCard({ kot, now, onItemStatus, onKotStatus }) {
  const ms = now - new Date(kot.created_at).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  const tone = ageTone(mins);
  const isNew = kot.status === 'pending' && mins < 1;
  const dineIn = !!kot.table_no;
  const Icon = dineIn ? UtensilsCrossed : ShoppingBag;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex shrink-0 flex-col overflow-hidden rounded-xl border-2 bg-white ${kot.status === 'ready' ? 'border-st-free' : AGE_BORDER[tone]} ${isNew ? 'ring-2 ring-accent/40' : ''}`}
    >
      <header className="flex items-start justify-between gap-3 px-4 pb-2 pt-3.5">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none text-slate-900">
            <Icon size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate">{dineIn ? kot.table_no : 'Takeaway'}</span>
          </h3>
          <p className="mt-1.5 truncate text-[13px] text-slate-500">{kot.kot_number} · {kot.waiter_name}{kot.group_table_nos ? ` · ${kot.group_table_nos}` : ''}</p>
        </div>
        <span className={`flex shrink-0 items-center gap-1.5 text-lg font-semibold tabular-nums ${AGE_TEXT[tone]} ${tone === 'late' ? 'animate-pulse' : ''}`}>
          <Clock size={16} aria-hidden="true" />{formatAge(ms)}
        </span>
      </header>
      <ul className="divide-y divide-dashed divide-slate-200 border-t border-slate-100 px-4">
        {kot.items.map((item) => <ItemRow key={item.id} kotId={kot.id} item={item} onItemStatus={onItemStatus} />)}
      </ul>
      <div className="px-4 pb-4 pt-2">
        <BulkAction kot={kot} onKotStatus={onKotStatus} />
      </div>
    </motion.article>
  );
}

// Cards only re-render when their KOT, the clock tick or the (stable) handlers change.
export default memo(KotCard);