import { useState } from 'react';
import CurrencyNote from './CurrencyNote';

const NOTES = [10, 20, 50, 100, 500];
const PERCENTS = [10, 20, 30, 40];
const MODES = [
  { key: 'cash', label: 'CASH' },
  { key: 'card', label: 'CARD' },
  { key: 'upi', label: 'UPI / QR' },
];
const SPLITS = [
  { key: 'card', label: 'CASH / CARD' },
  { key: 'upi', label: 'CASH / UPI' },
];
const money = (n) => Number(n).toFixed(2);
const key = 'bg-white border-slate-200 text-slate-900 shadow-sm hover:bg-slate-50';
const tab = 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white';
const btn = 'cursor-pointer select-none rounded-xl border font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40';

/** Cashier payment page: bill and discounts on the left, modes, numpad and rupee notes on the right. */
export default function PaymentModal({
  total, mode, onMode, pending, onConfirm, onClose, title, items = [], totals,
  orderNo, waiter, extras, blocked, locked, onQty, qtyBusy, onDeleteItem, discountType, discountValue, onDiscount, onPreview,
}) {
  const [typed, setTyped] = useState('');
  const [split, setSplit] = useState(null); // null | 'card' | 'upi'
  const [manual, setManual] = useState(false); // numpad types a discount instead of an amount
  const [discText, setDiscText] = useState('');

  const lines = items.filter((i) => i.status !== 'cancelled');
  const qty = lines.reduce((s, i) => s + Number(i.quantity), 0);
  const amount = Number(typed) || 0;
  const cash = !split && mode === 'cash';
  const valid = !blocked && total > 0 && (split ? amount > 0 && amount < total : !cash || amount >= total);
  const canPay = !pending && !manual && valid;

  const pay = () => {
    if (!canPay) return;
    if (split) {
      const first = Math.round(amount * 100) / 100;
      onConfirm(total, [
        { mode: 'cash', amount: first },
        { mode: split }, // no amount: takes whatever is left of the invoice
      ]);
    } else onConfirm(cash ? amount : total);
  };

  const press = (k) => {
    const next = (t) => (t.length >= 7 ? t : (t + k).replace(/^0+(?=\d)/, ''));
    if (manual) setDiscText(next);
    else setTyped(next);
  };
  const clear = () => (manual ? setDiscText('') : setTyped(''));
  const enter = () => {
    if (!manual) return pay();
    const v = Number(discText) || 0;
    onDiscount(v > 0 ? 'fixed' : null, v);
    setManual(false);
    setTyped('');
  };
  const percent = (p) => {
    const on = discountType === 'percentage' && Number(discountValue) === p;
    onDiscount(on ? null : 'percentage', on ? 0 : p); // tap again to remove
    setManual(false);
    setTyped('');
  };
  const pickMode = (m) => { onMode(m); setSplit(null); setTyped(''); };
  const pickSplit = (m) => { onMode('cash'); setSplit(m); setTyped(''); setManual(false); };

  let status = `Collect ₹${money(total)}`;
  if (blocked) status = blocked;
  else if (manual) status = `Type discount in ₹, then Enter`;
  else if (split) status = valid ? `Cash ₹${money(amount)} + ${split.toUpperCase()} ₹${money(total - amount)}` : 'Type the cash part';
  else if (cash && amount > 0) status = amount >= total ? `Change ₹${money(amount - total)}` : `Balance ₹${money(total - amount)}`;

  return (
    <div className="h-full min-h-0 overflow-auto bg-slate-100 p-3 text-slate-900">
      <div className="flex min-h-full flex-col gap-3 lg:h-full lg:min-h-0 lg:flex-row">
        {/* Left: bill */}
        <section aria-label="Bill" className="flex min-h-0 flex-col gap-2 lg:w-[47%]">
          <div className="flex flex-wrap gap-x-8 text-lg font-bold">
            <span>Table: {title}</span>
            {orderNo && <span>Order: {orderNo}</span>}
            {waiter && <span>{waiter}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {extras}
          </div>
          <div className="h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white lg:min-h-0 lg:h-auto lg:flex-1">
            <table className="w-full border-collapse text-sm font-semibold tabular-nums">
              <thead className="sticky top-0 bg-slate-900 text-white">
                <tr>{['SNO', 'ITEM', 'QTY', 'PRICE', 'AMOUNT'].map((h) => <th key={h} className="px-3 py-2 text-left">{h}</th>)}</tr>
              </thead>
              <tbody>
                {lines.map((i, n) => (
                  <tr key={i.id} className="border-b border-slate-100 [&>td]:px-3 [&>td]:py-1.5">
                    <td>{n + 1}</td>
                    <td className="uppercase">
                      <span className="flex items-center justify-between gap-2">
                        {i.item_name}
                        <span className="flex shrink-0 gap-1">
                          <button type="button" disabled={locked} onClick={() => onDeleteItem(i.id)} aria-label={`Delete ${i.item_name}`} className={`${btn} h-7 w-7 bg-white text-red-700`}>✕</button>
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className="flex items-center gap-1.5">
                        <button type="button" disabled={locked || qtyBusy} onClick={() => (i.quantity > 1 ? onQty(i, i.quantity - 1) : onDeleteItem(i.id))} aria-label={`Decrease ${i.item_name}`} className={`${btn} h-9 w-9 bg-white text-xl`}>−</button>
                        <span className="min-w-6 text-center text-base">{i.quantity}</span>
                        <button type="button" disabled={locked || qtyBusy} onClick={() => onQty(i, i.quantity + 1)} aria-label={`Increase ${i.item_name}`} className={`${btn} h-9 w-9 bg-white text-xl`}>+</button>
                      </span>
                    </td>
                    <td className="text-right">{money(i.total_price / i.quantity)}</td>
                    <td className="text-right">{money(i.total_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-2">
            <div className="flex w-2/5 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-500 [&>span:nth-child(even)]:text-2xl [&>span:nth-child(even)]:text-slate-900">
              <span>No Of Items</span><span>{lines.length}</span>
              <span className="mt-2">No Of Qty</span><span>{qty}</span>
            </div>
            {totals && (
              <dl className="grid flex-1 grid-cols-2 rounded-xl border border-slate-200 bg-white px-4 py-2 font-medium tabular-nums [&>dd]:text-right">
                <dt>Sub Total</dt><dd>{money(totals.subtotal)}</dd>
                <dt>GST</dt><dd>{money(totals.tax)}</dd>
                <dt>Discount</dt><dd>{money(totals.discount)}</dd>
                <dt>Rounding</dt><dd>{money(totals.roundOff)}</dd>
                <dt className="border-t border-dashed border-slate-300 pt-1 text-2xl font-bold">Total</dt>
                <dd className="border-t border-dashed border-slate-300 pt-1 text-2xl font-bold">₹{money(total)}</dd>
              </dl>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onClose} disabled={pending || !onClose} className={`${btn} h-11 border-slate-300 bg-white px-5 text-slate-700`}>Back</button>
            {PERCENTS.map((p) => (
              <button key={p} type="button" onClick={() => percent(p)} aria-pressed={discountType === 'percentage' && Number(discountValue) === p}
                className={`${btn} h-11 flex-1 whitespace-nowrap text-sm ${tab}`}>{p}% Dis</button>
            ))}
            <button type="button" aria-pressed={manual} onClick={() => { setManual((m) => !m); setDiscText(''); }}
              className={`${btn} h-11 px-3 text-sm ${tab}`}>Manual Discount</button>
            <button type="button" onClick={onPreview} className={`${btn} h-11 px-3 text-sm ${tab}`}>Draft Bill</button>
          </div>
        </section>

        {/* Right: payment */}
        <section aria-label="Payment" className="flex min-h-0 flex-1 flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <button key={m.key} type="button" aria-pressed={!split && mode === m.key} onClick={() => pickMode(m.key)}
                className={`${btn} h-12 ${tab}`}>{m.label}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SPLITS.map((s) => (
              <button key={s.key} type="button" aria-pressed={split === s.key} onClick={() => pickSplit(s.key)}
                className={`${btn} h-12 ${tab}`}>{s.label}</button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 text-lg font-bold">
            <span aria-live="polite">{status}</span>
            <span className="flex items-center gap-2">Paid Amt
              <output className="w-32 rounded-lg border border-slate-200 bg-white px-3 py-0.5 text-right tabular-nums">{money(amount)}</output>
            </span>
          </div>

          <div className="grid min-h-[420px] flex-1 lg:min-h-0 grid-cols-[3fr_2fr] gap-2">
            <div className="flex flex-col gap-2">
              <button type="button" disabled={manual || !!split} onClick={() => setTyped(String(total))} className={`${btn} h-11 border-orange-300 bg-orange-50 text-lg text-orange-800`}>Exact Amount</button>
              <div className="flex h-11 items-center justify-center rounded-xl border-2 border-slate-900 bg-white text-3xl font-bold tabular-nums">
                {manual ? `Disc ₹${discText || 0}` : money(amount)}
              </div>
              <div className="grid flex-1 grid-cols-3 gap-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
                  <button key={k} type="button" onClick={() => press(k)} className={`${btn} text-2xl ${key}`}>{k}</button>
                ))}
                <button type="button" onClick={clear} className={`${btn} border-red-200 bg-red-50 text-xl text-red-700`}>Clear</button>
                <button type="button" onClick={() => press('0')} className={`${btn} text-2xl ${key}`}>0</button>
                <button type="button" onClick={enter} disabled={!manual && !canPay} className={`${btn} border-transparent bg-accent text-xl text-slate-900 disabled:bg-slate-200 disabled:opacity-100 disabled:text-slate-400`}>{pending ? '…' : 'Enter'}</button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {NOTES.map((n) => (
                <CurrencyNote key={n} value={n} disabled={manual} onClick={() => setTyped(String(amount + n))} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
