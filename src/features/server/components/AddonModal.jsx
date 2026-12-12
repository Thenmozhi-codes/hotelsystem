import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Minus, PackagePlus, Plus } from 'lucide-react';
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
  const [qty, setQty] = useState({}); // addonId -> count
  const list = (addons.data ?? []).filter((a) => a.is_active);
  const chosen = list.filter((a) => qty[a.id]);
  const addonTotal = chosen.reduce((t, a) => t + Number(a.price) * qty[a.id], 0);
  // already sent to kitchen + still in the cart + the extras being picked now
  const sentTotal = sentItems.filter((i) => i.status !== 'cancelled').reduce((t, i) => t + Number(i.total_price), 0);
  const orderTotal = sentTotal + cartTotal(cart) + addonTotal;
  const change = (id, by) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + by) }));

  const add = () => {
    useCartStore.getState().addAddons(chosen.map((a) => ({ addon_id: a.id, item_name: `+ ${a.name} (${dish})`, price: Number(a.price), quantity: qty[a.id] })));
    onClose();
  };

  return (
    <Modal title="Add-ons" description="Pick the dish, then press + on the extras." icon={<PackagePlus size={20} />} size="lg" onClose={onClose}>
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
            <ul className="mt-3 grid max-h-[38vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
              {addons.isPending && <li className="col-span-full py-6 text-center text-slate-400">Loading…</li>}
              {addons.isError && <li className="col-span-full py-6 text-center text-danger">Couldn't load add-ons. Close and try again.</li>}
              {list.map((a) => (
                <li key={a.id} className={`flex flex-col gap-2 rounded-xl border-2 p-3 ${qty[a.id] ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white'}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">{a.name}</span>
                    <span className="text-sm tabular-nums text-slate-500">{Number(a.price) ? `₹${a.price}` : 'Free'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button type="button" className={step} disabled={!qty[a.id]} onClick={() => change(a.id, -1)} aria-label={`Less ${a.name}`}><Minus size={18} /></button>
                    <span className="text-lg font-bold tabular-nums">{qty[a.id] || 0}</span>
                    <button type="button" className={step} onClick={() => change(a.id, 1)} aria-label={`More ${a.name}`}><Plus size={18} /></button>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1 rounded-xl bg-slate-100 px-4 py-3 tabular-nums [&>dd]:text-right" aria-live="polite">
              <dt className="text-slate-600">Add-ons</dt><dd className="font-semibold">₹{addonTotal.toFixed(2)}</dd>
              <dt className="text-lg font-bold">Order total <span className="text-xs font-medium text-slate-500">(before GST)</span></dt>
              <dd className="text-2xl font-bold">₹{orderTotal.toFixed(2)}</dd>
            </dl>
            <button type="button" disabled={chosen.length === 0} onClick={add} className="mt-4 h-12 w-full cursor-pointer rounded-lg bg-accent font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">Add to order</button>
          </>
        )}
      </div>
    </Modal>
  );
}
