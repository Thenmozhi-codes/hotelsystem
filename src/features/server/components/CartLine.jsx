import { memo, useState } from 'react';
import { MessageSquarePlus, Split, X } from 'lucide-react';
import { useCartStore } from '../../cart/store';
import { CART_ROW_H, NoteModal } from '../../cashier/components/CashierCartLine';
import QtyStepper from '../../pos/components/QtyStepper';

/** One not-yet-sent cart item, always CART_ROW_H tall so the cart can be paged without scrolling. */
function CartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const splitLine = useCartStore((s) => s.splitLine);
  const [noteOpen, setNoteOpen] = useState(false);
  const id = item.line_id;
  const hasNote = !!item.special_instructions;

  const iconBtn = 'flex h-11 w-10 cursor-pointer items-center justify-center rounded-lg transition active:scale-95';

  return (
    <div style={{ height: CART_ROW_H }} className="flex shrink-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
      <div className="flex items-center justify-between gap-2 px-1">
        <h4 className="min-w-0 truncate text-base font-bold leading-[22px] text-slate-900" title={hasNote ? `${item.item_name} — ${item.special_instructions}` : item.item_name}>
          {item.item_name}
        </h4>
        <span className="shrink-0 text-base font-extrabold leading-[22px] text-slate-900 tabular-nums">₹{(item.price * item.quantity).toFixed(2)}</span>
      </div>

      <div className="flex items-center justify-between gap-1">
        <QtyStepper value={item.quantity} onChange={(delta) => changeQuantity(id, delta)} />
        <div className="flex items-center gap-1">
          {item.quantity > 1 && (
            <button type="button" onClick={() => splitLine(id)} title="Split one to give a separate note" aria-label="Split one" className={`${iconBtn} bg-slate-100 text-slate-600 hover:bg-slate-200`}>
              <Split size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            title={hasNote ? item.special_instructions : 'Add a note'}
            aria-label="Add a note"
            className={`${iconBtn} ${hasNote ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
          >
            <MessageSquarePlus size={18} />
          </button>
          <button type="button" onClick={() => removeItem(id)} title="Remove" aria-label="Remove item" className={`${iconBtn} text-slate-400 hover:bg-danger/10 hover:text-danger`}>
            <X size={20} />
          </button>
        </div>
      </div>

      {noteOpen && <NoteModal item={item} onClose={() => setNoteOpen(false)} />}
    </div>
  );
}

export default memo(CartLine);
