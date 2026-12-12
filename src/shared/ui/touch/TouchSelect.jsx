import { useMemo, useState } from 'react';
import { Check, ChevronRight, Search } from 'lucide-react';
import Sheet from './Sheet';

const SEARCH_FROM = 10; // show a search box only for long lists
const INLINE_MAX = 8;   // up to this many options are shown as buttons right on the form

/**
 * Touch replacement for <select>.
 *   - Short lists (up to 8 options) are a row of big buttons on the form itself: one tap, nothing opens.
 *   - Long lists show one big button that opens a full page of large option rows (with search).
 *   <TouchSelect title="Supplier" value={id} onChange={setId} options={[{ value: 1, label: 'Ravi Traders' }]} />
 * onChange gets the option's value (not an event). `required` keeps the browser's "fill this in" check.
 */
export default function TouchSelect({ id, title, value, onChange, options, placeholder = 'Select…', required = false, disabled = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const current = options.find((o) => String(o.value) === String(value));

  const shown = useMemo(() => {
    const t = term.trim().toLowerCase();
    return t ? options.filter((o) => String(o.label).toLowerCase().includes(t)) : options;
  }, [options, term]);

  const close = () => { setOpen(false); setTerm(''); };
  const pick = (v) => { onChange(v); close(); };

  // Keeps the browser's "please fill this in" check working without a real <select>.
  const requiredGuard = required && (
    <input tabIndex={-1} aria-hidden="true" required value={current ? String(current.value) : ''} onChange={() => {}} className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0" />
  );

  if (options.length > 0 && options.length <= INLINE_MAX) {
    return (
      <div className={`relative ${className}`}>
        <div id={id} role="radiogroup" aria-label={title ?? placeholder} className="flex flex-wrap gap-2">
          {options.map((o) => {
            const on = String(o.value) === String(value);
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={disabled}
                onClick={() => onChange(o.value)}
                className={`flex min-h-[var(--tap)] cursor-pointer items-center gap-2 rounded-xl border-2 px-4 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-800 active:bg-slate-100'}`}
              >
                {on && <Check size={18} aria-hidden="true" />}
                {o.label}
              </button>
            );
          })}
        </div>
        {requiredGuard}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="flex min-h-[var(--tap)] w-full items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-4 text-left text-base text-slate-900 transition active:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400"
      >
        <span className={`truncate ${current ? '' : 'text-slate-400'}`}>{current ? current.label : placeholder}</span>
        <ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
      </button>
      {requiredGuard}

      {open && (
        <Sheet title={title ?? placeholder} onClose={close}>
          {options.length > SEARCH_FROM && (
            <label className="mb-3 flex h-[var(--tap)] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5">
              <Search size={18} className="text-slate-400" aria-hidden="true" />
              <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
            </label>
          )}
          <ul className="space-y-2" role="listbox">
            {shown.map((o) => {
              const on = String(o.value) === String(value);
              return (
                <li key={o.value} role="option" aria-selected={on}>
                  <button
                    type="button"
                    onClick={() => pick(o.value)}
                    className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 text-left text-lg font-medium transition-colors active:bg-slate-100 ${on ? 'border-slate-900 bg-slate-900/5 text-slate-900' : 'border-slate-200 bg-white text-slate-800'}`}
                  >
                    <span className="min-w-0 flex-1">{o.label}</span>
                    {on && <Check size={22} className="shrink-0 text-slate-900" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
            {shown.length === 0 && <li className="py-8 text-center text-base text-slate-500">Nothing matches “{term}”.</li>}
          </ul>
        </Sheet>
      )}
    </div>
  );
}
