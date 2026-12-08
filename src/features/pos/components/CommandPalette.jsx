import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { CornerDownLeft, Search } from 'lucide-react';
import { selectCartTotal, selectQuantityOf, useCartStore } from '../../cart/store';
import { getUnitPrice } from '../../menu/utils';
import { formatINR, formatPriceShort, rankMenuMatches } from '../utils';
import AnimatedNumber from './AnimatedNumber';
import FoodTypeMark from './FoodTypeMark';

function ResultRow({ item, mode, active, id, onHover, onPick }) {
  const qty = useCartStore(selectQuantityOf(item.id));
  const available = !!item.is_available;
  const ref = useRef(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <li
      ref={ref}
      id={id}
      role="option"
      aria-selected={active}
      onMouseMove={onHover}
      onClick={() => onPick(item)}
      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${active ? 'bg-primary/10' : ''} ${available ? '' : 'opacity-50'}`}
    >
      <FoodTypeMark type={item.food_type} />
      <span className="w-14 shrink-0 font-mono text-xs text-slate-500">{item.item_code}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{item.item_name}</span>
      {!available && <span className="text-xs font-semibold text-danger">Out of stock</span>}
      {qty > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">×{qty}</span>}
      <span className="w-16 shrink-0 text-right text-sm font-bold text-primary">{formatPriceShort(getUnitPrice(item, mode))}</span>
    </li>
  );
}

/**
 * Ctrl+K quick add. Type an item code or name, ↑ ↓ to move, Enter to add, Esc to close.
 * Adding clears the box and keeps the palette open, so a whole order can be keyed in without the mouse.
 * Mount it only while open.
 */
export default function CommandPalette({ menu, mode, onClose }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const count = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const total = useCartStore(selectCartTotal);

  const results = useMemo(() => rankMenuMatches(menu, query).slice(0, 50), [menu, query]);
  const active = Math.min(cursor, Math.max(results.length - 1, 0));

  const pick = (item) => {
    if (!item?.is_available) return;
    addItem(item, mode);
    setQuery('');
    setCursor(0);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor(Math.min(active + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor(Math.max(active - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(results[active]);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.12 }}
          />
        </Dialog.Overlay>

        <div className="pointer-events-none fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh]">
          <Dialog.Content asChild aria-describedby={undefined}>
            <motion.div
              className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            >
              <Dialog.Title className="sr-only">Quick add items</Dialog.Title>

              <div className="flex items-center gap-3 border-b border-slate-100 px-4">
                <Search size={18} className="shrink-0 text-slate-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
                  onKeyDown={onKeyDown}
                  placeholder="Item code or name…"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-results"
                  aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
                  className="h-14 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400"
                />
                <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-400">Esc</kbd>
              </div>

              <ul id="palette-results" role="listbox" className="max-h-80 overflow-y-auto p-2">
                {results.map((item, index) => (
                  <ResultRow
                    key={item.id}
                    id={`palette-${item.id}`}
                    item={item}
                    mode={mode}
                    active={index === active}
                    onHover={() => setCursor(index)}
                    onPick={pick}
                  />
                ))}
                {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-slate-400">No item matches “{query}”</li>}
              </ul>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
                <span className="flex items-center gap-3">
                  <span><kbd className="font-semibold">↑↓</kbd> move</span>
                  <span className="flex items-center gap-1"><CornerDownLeft size={12} /> add</span>
                </span>
                <span className="font-medium text-slate-700">
                  Cart: {count} item{count === 1 ? '' : 's'} · <AnimatedNumber value={total} format={formatINR} className="font-bold text-primary" />
                </span>
              </div>
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
