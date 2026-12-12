const TONES = {
  neutral: 'border-slate-300 bg-white text-slate-800 active:bg-slate-100',
  danger: 'border-danger/30 bg-danger/5 text-danger active:bg-danger/15',
  primary: 'border-transparent bg-accent text-slate-900 active:brightness-95',
};

/**
 * Row/card action: icon + word, never an icon alone with a hover tooltip.
 * Below the md breakpoint the word hides (screen readers still get it) but the tap area stays full size.
 */
export default function ActionButton({ icon: Icon, label, tone = 'neutral', onClick, disabled = false, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`inline-flex h-[var(--tap)] min-w-[var(--tap)] shrink-0 items-center justify-center gap-2 rounded-xl border px-3 text-base font-semibold transition-[background-color,transform] active:scale-[0.97] disabled:opacity-50 ${TONES[tone]} ${className}`}
    >
      {Icon && <Icon size={20} aria-hidden="true" />}
      <span className="max-md:sr-only">{label}</span>
    </button>
  );
}
