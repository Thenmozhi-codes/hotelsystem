/** Line-art serving dome (cloche) with steam. Pure SVG, so it works offline and scales cleanly. */
export default function Cloche({ className = '' }) {
  return (
    <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cloche-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d4a24c" stopOpacity="0.22" />
          <stop offset="1" stopColor="#d4a24c" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* steam */}
      <g stroke="#f5e6c8" strokeWidth="2.5" strokeLinecap="round">
        <path className="animate-steam" d="M178 42 C168 30 188 20 178 6" />
        <path className="animate-steam [animation-delay:1.1s]" d="M200 38 C190 24 210 14 200 0" />
        <path className="animate-steam [animation-delay:2.2s]" d="M222 42 C212 30 232 20 222 6" />
      </g>

      {/* dome */}
      <path d="M70 232 C70 124 128 74 200 74 C272 74 330 124 330 232 Z" fill="url(#cloche-glass)" stroke="#d4a24c" strokeWidth="3" />
      <path d="M104 196 C108 146 138 110 180 99" stroke="#f5e6c8" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 222 C93 190 100 166 112 146" stroke="#f5e6c8" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />

      {/* knob */}
      <rect x="193" y="62" width="14" height="14" rx="3" fill="#1f1a16" stroke="#d4a24c" strokeWidth="2.5" />
      <circle cx="200" cy="55" r="10" fill="#1f1a16" stroke="#d4a24c" strokeWidth="2.5" />

      {/* plate */}
      <ellipse cx="200" cy="238" rx="176" ry="22" fill="#1f1a16" stroke="#d4a24c" strokeWidth="3" />
      <ellipse cx="200" cy="236" rx="140" ry="14" stroke="#d4a24c" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M40 252 C120 280 280 280 360 252" stroke="#d4a24c" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />

      {/* sparkles */}
      <g fill="#f5e6c8">
        <path d="M44 120 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 z" opacity="0.8" />
        <path d="M352 96 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z" opacity="0.7" />
        <path d="M330 168 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" opacity="0.5" />
      </g>
    </svg>
  );
}
