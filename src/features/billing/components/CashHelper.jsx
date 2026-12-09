import { useState } from 'react';

/** Cash tendered and change to return. Display only: nothing here is sent to the server. */
export default function CashHelper({ total }) {
  const [received, setReceived] = useState('');
  const quick = [...new Set([total, ...[100, 500, 1000].map((n) => Math.ceil(total / n) * n)])];
  const diff = Number(received) - total;
  return (
    <div className="mb-3">
      <div className="flex flex-wrap gap-2">
        {quick.map((n) => (
          <button key={n} type="button" onClick={() => setReceived(String(n))} className="h-11 rounded-lg border border-slate-200 px-3 text-sm font-bold tabular-nums">₹{n}</button>
        ))}
        <input type="number" inputMode="decimal" min="0" value={received} onChange={(e) => setReceived(e.target.value)} aria-label="Cash received" placeholder="Received" className="h-11 w-28 rounded-lg border border-slate-300 px-3" />
      </div>
      {received !== '' && (
        <p className={`mt-1 text-lg font-extrabold tabular-nums ${diff < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
          {diff < 0 ? `Short ₹${(-diff).toFixed(2)}` : `Balance ₹${diff.toFixed(2)}`}
        </p>
      )}
    </div>
  );
}
