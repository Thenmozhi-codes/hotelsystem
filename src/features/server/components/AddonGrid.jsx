import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Minus } from 'lucide-react';
import api from '../../../api/axios';
import { useCartStore } from '../../cart/store';

const tile = 'flex h-full w-full cursor-pointer select-none flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center active:scale-[0.97]';

/** Add-ons shown in the menu's own item area. cols / tileH come from the menu grid so the tiles match. */
export default function AddonGrid({ sentItems = [], cols, tileH, onClose }) {
  const cart = useCartStore((s) => s.items);
  const addons = useQuery({ queryKey: ['addons'], queryFn: async () => (await api.get('/addons')).data.data });
  // Dishes in the cart first, then dishes already sent to the kitchen.
  const dishes = [...new Set([...cart, ...sentItems.filter((i) => i.status !== 'cancelled')].filter((i) => i.menu_item_id).map((i) => i.item_name))];
  const [picked, setPicked] = useState(null);
  const dish = dishes.includes(picked) ? picked : dishes[0];
  const list = dish ? (addons.data ?? []).filter((a) => a.is_active) : [];
  const nameFor = (a) => `+ ${a.name} (${dish})`;
  const lineOf = (a) => cart.find((i) => i.addon_id === a.id && i.item_name === nameFor(a));
  const add = (a) => useCartStore.getState().addAddons([{ addon_id: a.id, item_name: nameFor(a), price: Number(a.price), quantity: 1 }]);

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto bg-slate-50 p-2">
      {dishes.length === 0 && <p className="py-6 text-center font-semibold text-slate-500">Add a dish to the order first.</p>}
      {dishes.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {dishes.map((d) => (
            <button key={d} type="button" aria-pressed={d === dish} onClick={() => setPicked(d)} className="h-11 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 font-semibold text-slate-700 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white">{d}</button>
          ))}
        </div>
      )}
      {addons.isPending && <p className="py-6 text-center text-slate-400">Loading…</p>}
      {addons.isError && <p className="py-6 text-center text-danger">Couldn't load add-ons. Go back and try again.</p>}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: `${tileH}px` }}>
        {list.map((a) => {
          const line = lineOf(a);
          return (
            <div key={a.id} className="relative">
              <button type="button" onClick={() => add(a)} className={`${tile} ${line ? 'border-accent bg-accent/10' : 'border-slate-200 bg-white'}`}>
                <span className="text-base font-semibold leading-tight text-slate-900">{a.name}</span>
                <span className="text-base font-bold tabular-nums text-slate-900">{Number(a.price) ? `₹${a.price}` : 'Free'}</span>
              </button>
              {line && (
                <>
                  <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-slate-900">×{line.quantity}</span>
                  <button type="button" onClick={() => useCartStore.getState().changeQuantity(line.line_id, -1)} aria-label={`Less ${a.name}`} className="absolute bottom-2 left-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white"><Minus size={16} /></button>
                </>
              )}
            </div>
          );
        })}
        {/* last tile, right after the add-ons */}
        <button type="button" onClick={onClose} className={`${tile} border-slate-900 bg-slate-900 text-base font-semibold text-white`}>
          <ArrowLeft size={22} /> Back
        </button>
      </div>
    </div>
  );
}
