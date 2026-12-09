import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-accent text-slate-900 hover:brightness-95',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100',
  danger: 'bg-danger text-white hover:brightness-110',
  dark: 'bg-slate-900 text-white hover:bg-slate-800',
};

const SIZES = {
  sm: 'min-h-11 px-4 py-2 text-sm gap-1.5',
  md: 'min-h-12 px-5 py-2.5 text-sm gap-2',
  lg: 'min-h-14 px-6 py-3 text-base gap-2',
};

/**
 * Shared button. `type` defaults to "button" (so it never submits a form by accident);
 * pass type="submit" for the submit button. `loading` shows a spinner and blocks clicks.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-lg font-semibold cursor-pointer select-none transition-colors duration-150 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}
