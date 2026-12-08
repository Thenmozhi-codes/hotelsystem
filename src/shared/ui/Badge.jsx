const TONES = {
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  warning: 'bg-amber-500/15 text-amber-700',
  primary: 'bg-primary/10 text-primary',
  neutral: 'bg-slate-100 text-slate-500',
};

const DOTS = {
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-amber-500',
  primary: 'bg-primary',
  neutral: 'bg-slate-400',
};

/** Small status pill. `dot` adds a coloured dot in front of the text. */
export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]} ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />}
      {children}
    </span>
  );
}
