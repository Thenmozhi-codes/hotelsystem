import { memo, useState } from 'react';
import { StickyNote, X } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { useCartStore } from '../../cart/store';
import { CARD_NOTE_CHIPS, toggleNoteChip } from '../../cart/utils';
import QtyStepper from '../../pos/components/QtyStepper';
import { formatINR } from '../../pos/utils';

export const CART_ROW_H = 88;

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
          className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {CARD_NOTE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setInstructions(lineId, toggleNoteChip(item.special_instructions, chip))}
              className={`cursor-pointer min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                item.special_instructions.includes(chip)
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary'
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

/** One not-yet-sent cart item, always CART_ROW_H tall so the cart can be paged without scrolling. */
function CashierCartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const [noteOpen, setNoteOpen] = useState(false);
  const id = item.line_id;
  const hasNote = !!item.special_instructions;

  return (
    <div style={{ height: CART_ROW_H }} className="flex shrink-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
      <div className="flex items-center justify-between gap-2 px-1">
        <h4 className="min-w-0 truncate text-base font-bold leading-[22px] text-slate-900" title={hasNote ? `${item.item_name} — ${item.special_instructions}` : item.item_name}>
          {item.item_name}
        </h4>
        <span className="shrink-0 text-base font-extrabold leading-[22px] text-slate-900 tabular-nums">{formatINR(item.price * item.quantity)}</span>
      </div>

      <div className="flex items-center justify-between gap-1">
        <QtyStepper value={item.quantity} onChange={(delta) => changeQuantity(id, delta)} />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            title={hasNote ? item.special_instructions : 'Add a note'}
            aria-label="Add a note"
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition active:scale-95 ${
              hasNote ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <StickyNote size={20} />
          </button>
          <button
            type="button"
            onClick={() => removeItem(id)}
            title="Remove"
            aria-label="Remove item"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-danger/10 hover:text-danger active:scale-95"
          >
            <X size={22} />
          </button>
        </div>
      </div>

      {noteOpen && <NoteModal item={item} onClose={() => setNoteOpen(false)} />}
    </div>
  );
}

export default memo(CashierCartLine);
