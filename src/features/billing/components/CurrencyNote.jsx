// Stylised rupee note: the real note's colour family and layout cues, deliberately not a copy of real currency.
const NOTES = {
  10: { paper: '#d9b99b', light: '#efdfce', ink: '#5c3517', words: 'Ten rupees' },
  20: { paper: '#d5e07a', light: '#eef3c4', ink: '#47500a', words: 'Twenty rupees' },
  50: { paper: '#8fd6e6', light: '#d3f0f6', ink: '#0b4f5e', words: 'Fifty rupees' },
  100: { paper: '#c3b5ea', light: '#e6e0f6', ink: '#3b2b75', words: 'Hundred rupees' },
  500: { paper: '#bfc2b8', light: '#e2e3de', ink: '#33362d', words: 'Five hundred rupees' },
};

/** A tappable note. Fills the height its flex column gives it. */
export default function CurrencyNote({ value, disabled, onClick }) {
  const n = NOTES[value];
  return (
    <button
      type="button" disabled={disabled} onClick={onClick} aria-label={`Add ₹${value}`}
      className="relative min-h-12 flex-1 cursor-pointer select-none overflow-hidden rounded-md shadow-md transition active:translate-y-0.5 active:scale-[0.97] active:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
      style={{
        color: n.ink,
        border: `2px solid ${n.ink}55`,
        background: `repeating-radial-gradient(circle at 78% 50%, transparent 0 5px, ${n.ink}14 5px 6px), linear-gradient(100deg, ${n.paper}, ${n.light} 45%, ${n.paper})`,
      }}
    >
      {/* inner printed frame */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-1 rounded-sm border border-dashed" style={{ borderColor: `${n.ink}66` }} />
      {/* watermark window */}
      <span aria-hidden="true" className="absolute left-[9%] top-1/2 flex aspect-square h-[68%] -translate-y-1/2 items-center justify-center rounded-full bg-white/60 font-serif text-xl font-bold" style={{ boxShadow: `inset 0 0 0 1px ${n.ink}44` }}>₹</span>
      {/* security thread */}
      <span aria-hidden="true" className="absolute inset-y-0 left-[30%] w-1.5" style={{ background: `repeating-linear-gradient(to bottom, ${n.ink}aa 0 7px, ${n.ink}33 7px 11px)` }} />
      <span aria-hidden="true" className="absolute right-3 top-1.5 text-xs font-bold leading-none">{value}</span>
      <span aria-hidden="true" className="absolute bottom-1.5 left-2.5 text-xs font-bold leading-none">{value}</span>
      <span className="absolute inset-y-0 left-[36%] right-3 flex flex-col items-center justify-center font-serif leading-none">
        <span className="text-3xl font-black tabular-nums">₹{value}</span>
        <span className="mt-1 text-[10px] font-semibold italic">{n.words}</span>
      </span>
    </button>
  );
}
