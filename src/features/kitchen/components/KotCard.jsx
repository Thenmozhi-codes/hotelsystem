import { tokenOf } from '../../../shared/lib/takeawayToken';
import { memo } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCheck, ChefHat, ChevronRight, Clock, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { NOTE_ICONS } from '../../cart/utils';
import { dishEmoji } from '../dishIcon';
import { ageTone, formatAge, getNextItemStatus } from '../utils';

// What the little button on an item row says, and the colour of the stage it moves the item to.
const NEXT_LABEL = { preparing: 'Start', ready: 'Done', served: 'Serve' };
const NEXT_STYLE = {
  preparing: 'bg-accent text-slate-900',
  ready: 'bg-st-free text-white',
  served: 'bg-slate-200 text-slate-900',
};

// How long the ticket has waited: green = on time, amber from 15 min, red from 30 min (see WARN_MIN / LATE_MIN in utils.js).
// The bar down the left edge and the timer both use it. A LATE ticket also glows red (see below).
const AGE_EDGE = { ok: 'bg-st-free', warn: 'bg-st-occupied', late: 'bg-danger' };
const AGE_TIMER = {
  ok: 'bg-st-free/10 text-emerald-700',
  warn: 'bg-st-occupied/15 text-amber-700',
  late: 'bg-danger text-white',
};

// Soft red halo that breathes (the pulse) around a late ticket. It is a separate layer behind the card, so the card itself stays crisp.
const LATE_GLOW = 'shadow-[0_0_0_3px_rgba(199,62,62,0.85),0_0_26px_6px_rgba(199,62,62,0.5)]';

// Notes that mean "this could make someone ill" are solid red; every other note is solid amber.
const ALERT_NOTE = /allerg|nut|gluten|jain|dairy|egg/i;

/** One dish. The whole row is the button: tap it to move just this dish to the next stage. */
function ItemRow({ kotId, item, onItemStatus }) {
  const next = getNextItemStatus(item.status);
  const notes = (item.special_instructions || '').split(',').map((n) => n.trim()).filter(Boolean);

  const content = (
    <>
      <span className="w-8 shrink-0 text-lg font-bold leading-none tabular-nums text-slate-900">{item.quantity}×</span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-lg" aria-hidden="true">{dishEmoji(item.item_name)}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-tight text-slate-900">{item.item_name}</span>
        {notes.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1">
            {notes.map((note) => (
              <span
                key={note}
                className={`rounded-md px-2 py-0.5 text-xs font-bold leading-tight ${ALERT_NOTE.test(note) ? 'bg-danger text-white' : 'bg-amber-300 text-slate-900'}`}
              >
                {NOTE_ICONS[note] || '📝'} {note}
              </span>
            ))}
          </span>
        )}
        {item.status === 'preparing' && (
          <span className="mt-1 flex items-center gap-2 text-xs font-semibold text-amber-700"><span className="h-2 w-2 animate-pulse rounded-full bg-st-occupied" aria-hidden="true" />Cooking</span>
        )}
        {item.status === 'ready' && (
          <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><Check size={14} strokeWidth={3} aria-hidden="true" />Ready</span>
        )}
      </span>
      {next && (
        <span className={`flex h-9 min-w-[3.75rem] shrink-0 items-center justify-center rounded-lg px-2.5 text-xs font-bold ${NEXT_STYLE[next]}`}>{NEXT_LABEL[next]}</span>
      )}
    </>
  );

  if (!next) return <li><div className="flex w-full items-center gap-3 py-2">{content}</div></li>;

  return (
    <li>
      <button
        type="button"
        // Stop the tap here, or it would also move the whole ticket.
        onClick={(e) => { e.stopPropagation(); onItemStatus({ kotId, itemId: item.id, status: next }); }}
        aria-label={`${item.item_name}: ${NEXT_LABEL[next]}`}
        className="-ml-6 -mr-4 flex min-h-[4rem] w-[calc(100%+2.5rem)] cursor-pointer items-center gap-3 py-2 pl-6 pr-4 text-left transition-colors active:bg-slate-900/5"
      >
        {content}
      </button>
    </li>
  );
}

/** Where the whole ticket goes on the next tap (null = nothing to do, e.g. dishes are at different stages). */
function bulkTarget(kot) {
  const allSame = kot.items.every((i) => i.status === kot.items[0]?.status);
  if (kot.status === 'pending') return { status: 'preparing', label: 'Start all', Icon: ChefHat, style: 'bg-accent text-slate-900' };
  if (kot.status === 'preparing' && allSame) return { status: 'ready', label: 'All ready', Icon: Check, style: 'bg-st-free text-white' };
  if (kot.status === 'ready') return { status: 'served', label: 'Picked up', Icon: CheckCheck, style: 'bg-slate-900 text-white' };
  return null;
}

function KotCard({ kot, now, onItemStatus, onKotStatus }) {
  const ms = now - new Date(kot.created_at).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  const tone = ageTone(mins);
  const late = tone === 'late';
  const isNew = kot.status === 'pending' && mins < 1;
  const dineIn = !!kot.table_no;
  const Icon = dineIn ? UtensilsCrossed : ShoppingBag;
  const target = bulkTarget(kot);
  const advance = target ? () => onKotStatus({ kotId: kot.id, status: target.status }) : undefined;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      // Tapping anywhere on the ticket (outside a dish row) moves the whole ticket. The big bar below is the same action, for keyboards.
      onClick={advance}
      className={`relative shrink-0 rounded-xl transition-transform ${target ? 'cursor-pointer active:scale-[0.99]' : ''}`}
    >
      {late && <span aria-hidden="true" className={`pointer-events-none absolute -inset-px rounded-xl animate-pulse ${LATE_GLOW}`} />}

      <div className={`relative flex flex-col overflow-hidden rounded-xl border-2 ${late ? 'border-danger bg-red-50' : 'border-slate-200 bg-white'} ${isNew ? 'ring-2 ring-accent/60' : ''}`}>
        <span className={`absolute inset-y-0 left-0 w-1.5 ${AGE_EDGE[tone]}`} aria-hidden="true" />

        <header className="flex items-start justify-between gap-2 py-2 pl-5 pr-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2.5 leading-none text-slate-900">
              <Icon size={17} className="shrink-0 text-slate-400" aria-hidden="true" />
              <span className={`truncate font-bold ${dineIn ? 'text-xl' : 'text-lg'}`}>{dineIn ? kot.table_no : `Takeaway ${tokenOf(kot) ?? ''}`}</span>
            </h3>
            <p className="mt-1 truncate text-[11px] text-slate-500">{kot.kot_number} · {kot.waiter_name}{kot.group_table_nos ? ` · ${kot.group_table_nos}` : ''}</p>
          </div>
          <span className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-sm font-bold tabular-nums ${AGE_TIMER[tone]}`}>
            <Clock size={14} aria-hidden="true" />{formatAge(ms)}
          </span>
        </header>

        <ul className="divide-y divide-slate-200 border-t border-slate-200 pl-5 pr-3">
          {kot.items.map((item) => <ItemRow key={item.id} kotId={kot.id} item={item} onItemStatus={onItemStatus} />)}
        </ul>

        {target && (
          <div className="py-2 pl-5 pr-3">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); advance(); }}
              className={`flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-md text-xs font-bold transition-[filter,transform] active:scale-[0.98] active:brightness-90 ${target.style}`}
            >
              <target.Icon size={15} /> {target.label} <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
}

// Cards only re-render when their KOT, the clock tick or the (stable) handlers change.
export default memo(KotCard);
