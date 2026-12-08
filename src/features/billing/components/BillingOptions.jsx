import { INVOICE_TYPES, PAYMENT_MODES } from '../utils';

const choiceClass = (active) =>
  `px-5 py-2 rounded-xl font-medium text-sm capitalize transition-all border-2 ${
    active ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
  }`;

const Card = ({ title, children }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
    <h3 className="font-bold text-slate-800 mb-3 text-sm">{title}</h3>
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

export function DiscountCard({ type, value, onTypeChange, onValueChange, disabled }) {
  return (
    <Card title="Discount">
      <div className="flex gap-3 flex-wrap">
        <select
          value={type || ''}
          onChange={(e) => onTypeChange(e.target.value || null)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          disabled={disabled}
        >
          <option value="">No Discount</option>
          <option value="percentage">% Percentage</option>
          <option value="fixed">₹ Fixed</option>
        </select>
        {type && (
          <input
            type="number" min="0" step="0.01" value={value}
            onChange={(e) => onValueChange(parseFloat(e.target.value) || 0)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-32"
            placeholder={type === 'percentage' ? '%' : '₹'}
            disabled={disabled}
          />
        )}
      </div>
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
