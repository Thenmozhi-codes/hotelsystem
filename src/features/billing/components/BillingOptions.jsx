import { useState } from 'react';
import { INVOICE_TYPES, PAYMENT_MODES } from '../utils';

const choiceClass = (active) =>
  `min-h-11 px-3 py-2 rounded-xl font-semibold text-sm capitalize transition-all border-2 ${
    active ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
  }`;

const Card = ({ title, children }) => (
  <div className="mb-3">
    <h3 className="font-bold text-slate-800 mb-1.5 text-sm">{title}</h3>
    {children}
  </div>
);

export function InvoiceTypeCard({ value, onChange }) {
  return (
    <Card title="Invoice Type">
      <div className="flex gap-2 flex-wrap">
        {INVOICE_TYPES.map((t) => (
          <button key={t.value} onClick={() => onChange(t.value)} className={choiceClass(value === t.value)}>
            {t.label}
          </button>
        ))}
      </div>
    </Card>
  );
}

const DISCOUNT_PRESETS = [5, 10, 15, 20];

export function DiscountCard({ type, value, onTypeChange, onValueChange, disabled }) {
  const isPreset = type === 'percentage' && DISCOUNT_PRESETS.includes(Number(value));
  const [custom, setCustom] = useState(!!type && !isPreset);

  const pickNone = () => { setCustom(false); onTypeChange(null); onValueChange(0); };
  const pickPreset = (n) => { setCustom(false); onTypeChange('percentage'); onValueChange(n); };
  const pickCustom = () => { setCustom(true); if (!type) onTypeChange('fixed'); };

  return (
    <Card title="Discount">
      <div className="flex flex-wrap gap-2">
        <button disabled={disabled} onClick={pickNone} className={choiceClass(!type && !custom)}>None</button>
        {DISCOUNT_PRESETS.map((n) => (
          <button key={n} disabled={disabled} onClick={() => pickPreset(n)} className={choiceClass(!custom && type === 'percentage' && Number(value) === n)}>{n}%</button>
        ))}
        <button disabled={disabled} onClick={pickCustom} className={choiceClass(custom)}>Custom</button>
      </div>

      {custom && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[['fixed', '₹ Amount'], ['percentage', '% Percent']].map(([v, label]) => (
              <button
                key={v}
                disabled={disabled}
                onClick={() => onTypeChange(v)}
                className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${type === v ? 'bg-white text-primary shadow-sm' : 'text-slate-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="number" inputMode="decimal" min="0" step="0.01" value={value || ''}
            onChange={(e) => onValueChange(parseFloat(e.target.value) || 0)}
            className="h-12 w-32 rounded-xl border border-slate-300 px-3 text-base"
            placeholder={type === 'percentage' ? '%' : '₹'}
            disabled={disabled}
          />
        </div>
      )}
    </Card>
  );
}

export function PaymentModeCard({ value, onChange, disabled }) {
  return (
    <Card title="Payment Mode">
      <div className="flex gap-2 flex-wrap">
        {PAYMENT_MODES.map((m) => (
          <button key={m} onClick={() => onChange(m)} className={choiceClass(value === m)} disabled={disabled}>
            {m}
          </button>
        ))}
      </div>
    </Card>
  );
}
