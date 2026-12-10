import { memo, useState } from 'react';
import { Minus, Plus, StickyNote, X } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useCartStore } from '../../cart/store';
import { CARD_NOTE_CHIPS, toggleNoteChip } from '../../cart/utils';
import { formatINR } from '../../pos/utils';

export const CART_ROW_H = 64; // one line per cart item

/** Note dialog: a note is typed or picked from chips, so the cart row itself stays one compact line. */
export function NoteModal({ item, onClose }) {
  const setInstructions = useCartStore((s) => s.setInstructions);
  const lineId = item.line_id;

  return (
    <Modal title={item.item_name} description="Note for the kitchen" size="sm" onClose={onClose}>
      <div className="p-5">
        <input
          type="text"
          placeholder="Add note (e.g. extra spicy)…"
          value={item.special_instructions}
          onChange={(e) => setInstructions(lineId, e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onClose()}
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-base outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-accent/30"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {CARD_NOTE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setInstructions(lineId, toggleNoteChip(item.special_instructions, chip))}
              className={`cursor-pointer min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                item.special_instructions.includes(chip)
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
        <ModalFooter>
          <Button onClick={onClose}>Done</Button>
        </ModalFooter>
      </div>
    </Modal>
  );
}

/** One not-yet-sent cart item on ONE row:  name | - qty + | price | note | remove. */
function CashierCartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const [noteOpen, setNoteOpen] = useState(false);
  const id = item.line_id;
  const hasNote = !!item.special_instructions;
  const stepBtn = 'flex h-full w-9 cursor-pointer items-center justify-center text-slate-500 transition-colors active:bg-slate-100';
  const iconBtn = 'flex h-10 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition active:scale-95';

  return (
    <div style={{ height: CART_ROW_H }} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2">
      <h4 className="min-w-0 flex-1 text-[15px] font-semibold leading-tight text-slate-900 line-clamp-2" title={hasNote ? `${item.item_name} — ${item.special_instructions}` : item.item_name}>
        {item.item_name}
        {hasNote && <span className="mt-0.5 block truncate text-xs font-medium italic text-primary">* {item.special_instructions}</span>}
      </h4>

      <div className="inline-flex h-10 shrink-0 items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
        <button type="button" aria-label="Decrease quantity" onClick={() => changeQuantity(id, -1)} className={`${stepBtn} hover:bg-danger/10 hover:text-danger`}><Minus size={16} /></button>
        <span className="w-7 text-center text-base font-bold tabular-nums text-slate-900">{item.quantity}</span>
        <button type="button" aria-label="Increase quantity" onClick={() => changeQuantity(id, 1)} className={`${stepBtn} hover:bg-success/10 hover:text-success`}><Plus size={16} /></button>
      </div>

      <span className="w-[3.75rem] shrink-0 text-right text-[15px] font-bold tabular-nums text-slate-900">{formatINR(item.price * item.quantity)}</span>

      <button
        type="button"
        onClick={() => setNoteOpen(true)}
        title={hasNote ? item.special_instructions : 'Add a note'}
        aria-label="Add a note"
        className={`${iconBtn} ${hasNote ? 'bg-accent/15 text-primary' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
      >
        <StickyNote size={18} />
      </button>
      <button type="button" onClick={() => removeItem(id)} title="Remove" aria-label="Remove item" className={`${iconBtn} text-slate-400 hover:bg-danger/10 hover:text-danger`}>
        <X size={20} />
      </button>

      {noteOpen && <NoteModal item={item} onClose={() => setNoteOpen(false)} />}
    </div>
  );
}

export default memo(CashierCartLine);