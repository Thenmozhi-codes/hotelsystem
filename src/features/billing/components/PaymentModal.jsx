import { useState } from 'react';
import { Delete, X } from 'lucide-react';
import { PAYMENT_MODES } from '../utils';

const NOTES = [10, 20, 50, 100, 200, 500];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'];
const MODE_LABEL = { cash: 'Cash', card: 'Card', upi: 'UPI / QR' };

const money = (n) => `₹${Number(n).toFixed(2)}`;

/**
 * Take the payment, in two columns: the bill on the left, the payment on the right
 * (mode chips, amount + Exact, numpad, note chips, change) and one saffron Pay button.
 * `items` and `totals` are optional; without them the left column only shows the amount due.
 */
export default function PaymentModal({ total, mode, onMode, pending, onConfirm, onClose, title, items = [], totals = null }) {
  const [typed, setTyped] = useState('');
  const received = typed === '' ? 0 : Number(typed);
  const cash = mode === 'cash';
  const short = Math.max(0, total - received);
  const change = Math.max(0, received - total);
  const canPay = !pending && (!cash || received >= total);
  const lines = items.filter((i) => i.status !== 'cancelled');

  const press = (k) => setTyped((t) => (k === '⌫' ? t.slice(0, -1) : t.length >= 8 ? t : (t + k).replace(/^0+(?=\d)/, '')));
  const addNote = (n) => setTyped(String((typed === '' ? 0 : Number(typed)) + n));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-label="Payment">
      <div className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:flex-row">
        {/* Left: the bill */}
        <section aria-label="Bill" className="flex max-h-[40%] min-h-0 shrink-0 flex-col border-b border-slate-200 bg-slate-50 md:max-h-none md:w-[42%] md:border-b-0 md:border-r">
          <div className="shrink-0 px-5 pb-2 pt-4">
            <h2 className="text-lg font-semibold text-slate-900">Bill · {title}</h2>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            {lines.length > 0 && (
              <ul className="divide-y divide-dashed divide-slate-200 text-[15px]">
                {lines.map((i) => (
                  <li key={i.id} className="flex items-baseline justify-between gap-3 py-2">
                    <span className="min-w-0 flex-1 text-slate-800"><span className="font-semibold tabular-nums">{i.quantity}x</span> {i.item_name}</span>
                    <span className="font-medium tabular-nums text-slate-900">{money(i.total_price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="shrink-0 space-y-1.5 border-t border-dashed border-slate-300 px-5 pb-4 pt-3 tabular-nums">
            {totals && (
              <div className="space-y-1 text-[15px]">
                <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="text-slate-800">{money(totals.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="text-slate-800">{money(totals.tax)}</span></div>
                {totals.discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>-{money(totals.discount)}</span></div>}
                {Math.abs(totals.roundOff) >= 0.005 && (
                  <div className="flex justify-between text-[13px] text-slate-400"><span>Round off</span><span>{totals.roundOff > 0 ? '+' : '-'}{money(Math.abs(totals.roundOff))}</span></div>
                )}
              </div>
            )}
            <p className="pt-1 text-[13px] text-slate-500">Amount due</p>
            <p className="text-[40px] font-semibold leading-none text-slate-900">₹{total}</p>
          </div>
        </section>

        {/* Right: the payment */}
        <section aria-label="Payment" className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between px-5 pb-1 pt-3">
            <h2 className="text-lg font-semibold text-slate-900">Payment</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100"><X size={22} /></button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3">
            <div role="group" aria-label="Payment mode" className="grid grid-cols-3 gap-2">
              {PAYMENT_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => { onMode(m); setTyped(''); }}
                  className={`h-12 cursor-pointer rounded-lg border text-[15px] font-semibold transition-colors ${mode === m ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'}`}
                >
                  {MODE_LABEL[m] ?? m}
                </button>
              ))}
            </div>

            {cash ? (
              <div className="mt-3">
                <div className="flex gap-2">
                  <div className={`flex h-14 flex-1 items-center justify-end rounded-lg border px-4 text-2xl font-semibold tabular-nums ${typed === '' ? 'border-slate-200 text-slate-300' : 'border-slate-900 text-slate-900'}`}>{typed === '' ? total : typed}</div>
                  <button type="button" onClick={() => setTyped(String(total))} className="h-14 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 text-[15px] font-semibold text-slate-800 transition-colors hover:border-slate-900 active:scale-[0.98]">Exact</button>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-2">
                  {KEYS.map((k) => (
                    <button key={k} type="button" onClick={() => press(k)} aria-label={k === '⌫' ? 'Backspace' : k} className="flex h-12 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-xl font-semibold tabular-nums text-slate-900 transition-colors hover:bg-slate-50 active:scale-95">
                      {k === '⌫' ? <Delete size={20} /> : k}
                    </button>
                  ))}
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {NOTES.map((n) => (
                    <button key={n} type="button" onClick={() => addNote(n)} className="h-11 min-w-[3.5rem] flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-2 text-[15px] font-semibold tabular-nums text-slate-800 transition-colors hover:border-slate-900 active:scale-95">+₹{n}</button>
                  ))}
                  <button type="button" onClick={() => setTyped('')} className="h-11 min-w-[3.5rem] flex-1 cursor-pointer rounded-lg px-2 text-[15px] font-semibold text-slate-600 transition-colors hover:bg-slate-100">Clear</button>
                </div>

                <div className={`mt-3 flex items-center justify-between rounded-lg px-4 py-3 ${received >= total ? 'bg-success/10' : 'bg-st-occupied-soft'}`}>
                  <span className={`text-[15px] font-semibold ${received >= total ? 'text-success' : 'text-st-occupied'}`}>{received >= total ? 'Change' : 'Still to pay'}</span>
                  <span className="text-2xl font-semibold tabular-nums text-slate-900">₹{received >= total ? change : short}</span>
                </div>
              </div>
            ) : (
              <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-[15px] text-slate-600">
                Collect <span className="font-semibold tabular-nums text-slate-900">₹{total}</span> by {MODE_LABEL[mode] ?? mode}, then confirm.
              </p>
            )}
          </div>

          <div className="shrink-0 border-t border-slate-200 p-4">
            <button
              type="button"
              disabled={!canPay}
              onClick={() => onConfirm(cash ? received : total)}
              className="h-14 w-full cursor-pointer rounded-lg bg-accent text-lg font-semibold tabular-nums text-slate-900 transition-[filter,transform] hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:active:scale-100"
            >
              {pending ? 'Processing…' : `Pay ₹${total}`}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
