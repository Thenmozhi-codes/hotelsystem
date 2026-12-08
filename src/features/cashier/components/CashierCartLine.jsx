import { memo, useState } from 'react';
import { motion } from 'motion/react';
import { StickyNote, Trash2 } from 'lucide-react';
import { useCartStore } from '../../cart/store';
import { CARD_NOTE_CHIPS, toggleNoteChip } from '../../cart/utils';
import QtyStepper from '../../pos/components/QtyStepper';
import { formatINR } from '../../pos/utils';

/** One not-yet-sent cart item. Re-renders only when its own line changes. */
function CashierCartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const setInstructions = useCartStore((s) => s.setInstructions);
  const [noteOpen, setNoteOpen] = useState(() => !!item.special_instructions);
  const id = item.menu_item_id;
  const hasNote = !!item.special_instructions;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
      className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-semibold text-slate-900">{item.item_name}</h4>
          <p className="text-xs text-slate-500">{formatINR(item.price)} each</p>
        </div>
        <span className="shrink-0 text-sm font-bold text-slate-900 tabular-nums">{formatINR(item.price * item.quantity)}</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between">
        <QtyStepper value={item.quantity} onChange={(delta) => changeQuantity(id, delta)} />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setNoteOpen((open) => !open)}
            title="Add a note"
            aria-label="Add a note"
            aria-expanded={noteOpen}
            className={`cursor-pointer rounded-lg p-2 transition-colors ${hasNote ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'}`}
          >
            <StickyNote size={16} />
          </button>
          <button
            type="button"
            onClick={() => removeItem(id)}
            title="Remove"
            aria-label="Remove item"
            className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {noteOpen && (
        <div className="mt-2.5">
          <input
            type="text"
            placeholder="Add note (e.g. extra spicy)…"
            value={item.special_instructions}
            onChange={(e) => setInstructions(id, e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CARD_NOTE_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setInstructions(id, toggleNoteChip(item.special_instructions, chip))}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  item.special_instructions.includes(chip)
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default memo(CashierCartLine);
