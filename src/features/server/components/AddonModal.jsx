import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Minus, PackagePlus, Plus } from 'lucide-react';
import api from '../../../api/axios';
import Modal from '../../../shared/ui/Modal';
import { useCartStore } from '../../cart/store';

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
  const change = (id, by) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + by) }));

  const add = () => {
    useCartStore.getState().addAddons(chosen.map((a) => ({ addon_id: a.id, item_name: `+ ${a.name} (${dish})`, price: Number(a.price), quantity: qty[a.id] })));
    onClose();
  };

  return (
    <Modal title="Add-ons" description="Pick the dish, then press + on the extras." icon={<PackagePlus size={20} />} size="md" onClose={onClose}>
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
            <ul className="mt-3 max-h-[38vh] divide-y divide-slate-100 overflow-y-auto">
              {addons.isPending && <li className="py-6 text-center text-slate-400">Loading…</li>}
              {addons.isError && <li className="py-6 text-center text-danger">Couldn't load add-ons. Close and try again.</li>}
              {list.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2">
                  <span className="flex-1 font-semibold text-slate-900">{a.name}</span>
                  <span className="text-sm tabular-nums text-slate-500">{Number(a.price) ? `₹${a.price}` : 'Free'}</span>
                  <button type="button" className={step} disabled={!qty[a.id]} onClick={() => change(a.id, -1)} aria-label={`Less ${a.name}`}><Minus size={18} /></button>
                  <span className="w-6 text-center font-semibold tabular-nums">{qty[a.id] || 0}</span>
                  <button type="button" className={step} onClick={() => change(a.id, 1)} aria-label={`More ${a.name}`}><Plus size={18} /></button>
                </li>
              ))}
            </ul>
            <button type="button" disabled={chosen.length === 0} onClick={add} className="mt-4 h-12 w-full cursor-pointer rounded-lg bg-accent font-semibold text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">Add to order</button>
          </>
        )}
      </div>
    </Modal>
  );
}
