import { Delete, X } from 'lucide-react';

const SIZE = 'h-[clamp(2.75rem,7.4vh,4rem)]';

/** One key. A soft light follows the pointer across it; `pressed` mirrors a physical keyboard press. */
function Key({ children, className = '', pressed = false, ...props }) {
  const follow = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <button
      type="button"
      onPointerMove={follow}
      data-pressed={pressed}
      className={`group relative w-full cursor-pointer select-none touch-manipulation overflow-hidden rounded-2xl border font-display text-2xl font-semibold shadow-[0_2px_0_rgb(70_30_5/0.07)] transition-[transform,background-color,border-color,box-shadow] duration-100 active:translate-y-px active:scale-[0.96] data-[pressed=true]:translate-y-px data-[pressed=true]:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 ${SIZE} ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-data-[pressed=true]:opacity-100 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgb(234_88_12/0.2),transparent_72%)]"
      />
      <span className="relative flex items-center justify-center">{children}</span>
    </button>
  );
}

export default function Keypad({ onDigit, onClear, onErase, disabled, canErase, pressed }) {
  const digitStyle = 'border-slate-200 bg-white text-slate-800 hover:border-primary/40 data-[pressed=true]:border-primary/50 data-[pressed=true]:bg-primary/10';
  return (
    <div className="grid grid-cols-3 gap-[clamp(0.4rem,1.3vh,0.7rem)]">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
        <Key key={d} pressed={pressed === String(d)} onClick={() => onDigit(String(d))} disabled={disabled} className={digitStyle}>{d}</Key>
      ))}
      <Key
        onClick={onClear}
        disabled={disabled}
        pressed={pressed === 'Escape'}
        title="Clear (Esc)"
        aria-label="Clear"
        className="border-danger/25 bg-danger/10 text-danger hover:bg-danger/15 data-[pressed=true]:bg-danger/20"
      >
        <X size={22} strokeWidth={2.5} />
      </Key>
      <Key pressed={pressed === '0'} onClick={() => onDigit('0')} disabled={disabled} className={digitStyle}>0</Key>
      <Key
        onClick={onErase}
        disabled={disabled || !canErase}
        pressed={pressed === 'Backspace'}
        title="Erase (Backspace)"
        aria-label="Erase"
        className="border-amber-300/60 bg-amber-50 text-amber-700 hover:bg-amber-100 data-[pressed=true]:bg-amber-100"
      >
        <Delete size={22} strokeWidth={2} />
      </Key>
    </div>
  );
}
