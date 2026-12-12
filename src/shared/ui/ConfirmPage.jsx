import { AlertTriangle, HelpCircle } from 'lucide-react';
import FullPage from './FullPage';

const BTN = 'flex h-[var(--tap-lg)] w-full cursor-pointer items-center justify-center rounded-2xl px-4 text-lg font-semibold transition-[filter,transform] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60';

/**
 * "Are you sure?" as a full page with two big buttons (instead of a small dialog).
 * tone="danger" is red (delete); anything else is the normal saffron button.
 */
export default function ConfirmPage({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'danger', pending = false, onConfirm, onCancel, z }) {
  const danger = tone === 'danger';
  const Icon = danger ? AlertTriangle : HelpCircle;
  return (
    <FullPage title="Please confirm" size="sm" card={false} onClose={onCancel} z={z}>
      <div className="flex min-h-[55dvh] flex-col items-center justify-center py-8 text-center">
        <div className={`mb-6 flex h-24 w-24 items-center justify-center rounded-full ${danger ? 'bg-danger/10 text-danger' : 'bg-accent/20 text-primary'}`}>
          <Icon size={46} aria-hidden="true" />
        </div>
        <h2 className="text-3xl font-semibold leading-tight text-slate-900">{title}</h2>
        {message && <p className="mt-3 max-w-md text-lg text-slate-600">{message}</p>}
        <div className="mt-10 grid w-full max-w-lg gap-3 sm:grid-cols-2">
          <button type="button" onClick={onCancel} disabled={pending} className={`${BTN} border border-slate-300 bg-white text-slate-800 active:bg-slate-100`}>{cancelLabel}</button>
          <button type="button" onClick={onConfirm} disabled={pending} className={`${BTN} ${danger ? 'bg-danger text-white' : 'bg-accent text-slate-900'}`}>{pending ? 'Please wait…' : confirmLabel}</button>
        </div>
      </div>
    </FullPage>
  );
}
