import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Minus, PackagePlus } from 'lucide-react';
import api from '../../../api/axios';
import Modal from '../../../shared/ui/Modal';
import { useCartStore } from '../../cart/store';
import { cartTotal } from '../../cart/utils';

const step = 'flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30';

/** Pick a dish, then the extras for it (raita, sambar, chutney...). Free ones have price 0. */
export default function AddonModal({ sentItems = [], onClose }) {
  const cart = useCartStore((s) => s.items);
  const addons = useQuery({ queryKey: ['addons'], queryFn: async () => (await api.get('/addons')).data.data });
  // Dishes in the cart first, then dishes already sent to the kitchen.
  const dishes = [...new Set([...cart, ...sentItems.filter((i) => i.status !== 'cancelled')].filter((i) => i.menu_item_id).map((i) => i.item_name))];
  const [picked, setPicked] = useState(null);
  const dish = picked ?? dishes[0];
  const list = (addons.data ?? []).filter((a) => a.is_active);
  // Tapping adds straight to the cart, so the cart is the only count.
  const nameFor = (a) => `+ ${a.name} (${dish})`;
  const lineOf = (a) => cart.find((i) => i.addon_id === a.id && i.item_name === nameFor(a));
  const add = (a) => useCartStore.getState().addAddons([{ addon_id: a.id, item_name: nameFor(a), price: Number(a.price), quantity: 1 }]);
  const addonTotal = cartTotal(cart.filter((i) => i.addon_id));
  // already sent to kitchen + everything in the cart (add-ons included)
  const sentTotal = sentItems.filter((i) => i.status !== 'cancelled').reduce((t, i) => t + Number(i.total_price), 0);
  const orderTotal = sentTotal + cartTotal(cart);

  return (
    <Modal title="Add-ons" description="Pick the dish, then tap an extra to add it." icon={<PackagePlus size={20} />} size="lg" onClose={onClose}>
      <div className="p-5">
        {dishes.length === 0 ? (
          <p className="py-6 text-center text-slate-500">Add a dish to the order first.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {dishes.map((d) => (
                <button key={d} type="button" aria-pressed={d === dish} onClick={() => setPicked(d)} className="h-11 cursor-pointer rounded-lg border border-slate-200 px-3 font-semibold text-slate-700 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white">{d}</button>
              ))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {addons.isPending && <li className="col-span-full py-6 text-center text-slate-400">Loading…</li>}
              {addons.isError && <li className="col-span-full py-6 text-center text-danger">Couldn't load add-ons. Go back and try again.</li>}
              {list.map((a) => {
                const line = lineOf(a);
                return (
                  <li key={a.id} className="relative">
                    <button type="button" onClick={() => add(a)} className={`flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center active:scale-95 ${line ? 'border-slate-900 bg-slate-100' : 'border-slate-200 bg-white'}`}>
                      <span className="font-semibold text-slate-900">{a.name}</span>
                      <span className="text-sm tabular-nums text-slate-500">{Number(a.price) ? `₹${a.price}` : 'Free'}</span>
                    </button>
                    {line && (
                      <>
                        <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-slate-900 px-2 py-0.5 text-sm font-bold text-white">×{line.quantity}</span>
                        <button type="button" className={`${step} absolute bottom-2 left-2 !h-9 !w-9`} onClick={() => useCartStore.getState().changeQuantity(line.line_id, -1)} aria-label={`Less ${a.name}`}><Minus size={16} /></button>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1 rounded-xl bg-slate-100 px-4 py-3 tabular-nums [&>dd]:text-right" aria-live="polite">
              <dt className="text-slate-600">Add-ons</dt><dd className="font-semibold">₹{addonTotal.toFixed(2)}</dd>
              <dt className="text-lg font-bold">Order total <span className="text-xs font-medium text-slate-500">(before GST)</span></dt>
              <dd className="text-2xl font-bold">₹{orderTotal.toFixed(2)}</dd>
            </dl>
          </>
        )}
        <button type="button" onClick={onClose} className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800 active:bg-slate-100"><ArrowLeft size={20} /> Back</button>
      </div>
    </Modal>
  );
}
