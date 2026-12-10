import { memo, useState } from 'react';
import { Minus, MessageSquarePlus, Plus, Split, X } from 'lucide-react';
import { useCartStore } from '../../cart/store';
import { NoteModal } from '../../cashier/components/CashierCartLine';

/** Height of one cart row on the waiter screen: a single line, so more items fit without paging. */
export const SERVER_ROW_H = 64;

const rupees = (n) => `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;

/**
 * One not-yet-sent cart item, on ONE row:  name  |  - qty +  |  price  |  note  |  remove.
 * The name may wrap to two lines; everything else keeps its size so the rows line up down the cart.
 */
function CartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const splitLine = useCartStore((s) => s.splitLine);
  const [noteOpen, setNoteOpen] = useState(false);
  const id = item.line_id;
  const hasNote = !!item.special_instructions;

  const iconBtn = 'flex h-10 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition active:scale-95';
  const stepBtn = 'flex h-full w-9 cursor-pointer items-center justify-center text-slate-500 transition-colors active:bg-slate-100';

  return (
    <div style={{ height: SERVER_ROW_H }} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 shadow-xs">
      <h4
        className="min-w-0 flex-1 text-[15px] font-bold leading-tight text-slate-900 line-clamp-2"
        title={hasNote ? `${item.item_name} — ${item.special_instructions}` : item.item_name}
      >
        {item.item_name}
        {hasNote && <span className="mt-0.5 block truncate text-xs font-medium italic text-primary">* {item.special_instructions}</span>}
      </h4>

      <div className="inline-flex h-10 shrink-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
        <button type="button" aria-label="Decrease quantity" onClick={() => changeQuantity(id, -1)} className={`${stepBtn} hover:bg-danger/10 hover:text-danger`}><Minus size={16} /></button>
        <span className="w-7 text-center text-base font-bold tabular-nums text-slate-900">{item.quantity}</span>
        <button type="button" aria-label="Increase quantity" onClick={() => changeQuantity(id, 1)} className={`${stepBtn} hover:bg-success/10 hover:text-success`}><Plus size={16} /></button>
      </div>

      <span className="w-[3.75rem] shrink-0 text-right text-[15px] font-extrabold tabular-nums text-slate-900">{rupees(item.price * item.quantity)}</span>

      {item.quantity > 1 && (
        <button type="button" onClick={() => splitLine(id)} title="Split one to give a separate note" aria-label="Split one" className={`${iconBtn} bg-slate-100 text-slate-600 hover:bg-slate-200`}>
          <Split size={16} />
        </button>
      )}
      <button
        type="button"
        onClick={() => setNoteOpen(true)}
        title={hasNote ? item.special_instructions : 'Add a note'}
        aria-label="Add a note"
        className={`${iconBtn} ${hasNote ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
      >
        <MessageSquarePlus size={17} />
      </button>
      <button type="button" onClick={() => removeItem(id)} title="Remove" aria-label="Remove item" className={`${iconBtn} text-slate-400 hover:bg-danger/10 hover:text-danger`}>
        <X size={19} />
      </button>

      {noteOpen && <NoteModal item={item} onClose={() => setNoteOpen(false)} />}
    </div>
  );
}

export default memo(CartLine);