import { memo } from 'react';
import { Trash2 } from 'lucide-react';
import { useCartStore } from '../../cart/store';
import { CARD_NOTE_CHIPS, toggleNoteChip } from '../../cart/utils';

/** One not-yet-sent cart item. Re-renders only when its own line changes. */
function CartLine({ item }) {
  const changeQuantity = useCartStore((s) => s.changeQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const setInstructions = useCartStore((s) => s.setInstructions);
  const id = item.menu_item_id;

  return (
    <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-slate-800 line-clamp-1">{item.item_name}</h4>
          <p className="text-xs text-primary font-semibold">₹{item.price.toFixed(2)} each</p>
        </div>
        <span className="font-bold text-slate-700 ml-2">₹{(item.price * item.quantity).toFixed(2)}</span>
      </div>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          <button onClick={() => changeQuantity(id, -1)} className="w-8 h-8 rounded-md bg-white text-slate-600 font-bold shadow-sm hover:text-danger active:bg-red-50">-</button>
          <span className="w-8 text-center font-bold text-slate-800">{item.quantity}</span>
          <button onClick={() => changeQuantity(id, 1)} className="w-8 h-8 rounded-md bg-white text-slate-600 font-bold shadow-sm hover:text-success active:bg-green-50">+</button>
        </div>
        <button onClick={() => removeItem(id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
          <Trash2 size={18} />
        </button>
      </div>
      <div className="mt-2">
        <input
          type="text"
          placeholder="Add note (e.g. extra spicy)..."
          value={item.special_instructions}
          onChange={(e) => setInstructions(id, e.target.value)}
          className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary placeholder:text-slate-400"
        />
        <div className="flex flex-wrap gap-1 mt-2">
          {CARD_NOTE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setInstructions(id, toggleNoteChip(item.special_instructions, chip))}
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border transition-all ${
                item.special_instructions.includes(chip)
                  ? 'bg-primary/10 border-primary/40 text-primary'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-primary/40 hover:text-primary'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(CartLine);
