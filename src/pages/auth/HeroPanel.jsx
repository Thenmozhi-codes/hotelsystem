import { motion } from 'motion/react';
import { BarChart3, Check, ChefHat, Receipt, TableProperties, UtensilsCrossed } from 'lucide-react';
import { BRAND } from './brand';
import Cloche from './Cloche';

const FEATURES = [
  { icon: Receipt, label: 'Smart Billing' },
  { icon: ChefHat, label: 'Kitchen Display' },
  { icon: TableProperties, label: 'Table Management' },
  { icon: BarChart3, label: 'Live Reports' },
];

/** A little floating glass card, like an order slip. */
function FloatingCard({ className, delay = 0, children }) {
  return (
    <motion.div
      animate={{ y: [0, -9, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay }}
      className={`absolute rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white shadow-2xl backdrop-blur-md ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Left side of the sign-in screens (wide screens only). */
export default function HeroPanel() {
  return (
    <div className="relative hidden w-[55%] shrink-0 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-[#4a2a0f] lg:flex">
      {/* gold lattice that fades toward the edges */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.09] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]"
      >
        <defs>
          <pattern id="auth-lattice" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M28 0 L56 28 L28 56 L0 28 Z" fill="none" stroke="#d4a24c" strokeWidth="1" />
            <circle cx="28" cy="28" r="1.8" fill="#d4a24c" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#auth-lattice)" />
      </svg>
      <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 h-[30rem] w-[30rem] rounded-full bg-primary/30 blur-3xl" />

      {/* menu-card frame with diamond ornaments */}
      <div className="absolute inset-7 rounded-[28px] border border-accent/25">
        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-accent/70" />
        <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-accent/70" />
      </div>

      <div className="relative z-10 flex w-full flex-col justify-between gap-4 px-16 py-10 text-white 2xl:py-14">
        {/* brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 ring-1 ring-accent/40">
            <UtensilsCrossed className="text-accent" size={24} />
          </div>
          <div>
            <p className="font-display text-xl font-semibold leading-tight">{BRAND.name}</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent/80">Point of Sale</p>
          </div>
        </div>

        {/* illustration */}
        <div className="flex min-h-0 flex-1 items-center justify-center py-2">
        <div className="relative aspect-[4/3] h-full max-h-[22rem]">
          <Cloche className="h-full w-full drop-shadow-[0_20px_40px_rgb(0_0_0/0.45)]" />

          <FloatingCard className="-right-6 top-6" delay={0.4}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success"><Check size={16} strokeWidth={3} /></span>
              <div>
                <p className="text-sm font-semibold leading-tight">Table 07</p>
                <p className="text-xs text-white/65">Order ready to serve</p>
              </div>
            </div>
          </FloatingCard>

          <FloatingCard className="-left-8 bottom-10" delay={1.6}>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Paid · UPI</p>
            <p className="font-display text-2xl font-semibold leading-tight">₹1,240.00</p>
          </FloatingCard>
        </div>
        </div>

        {/* message */}
        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-tight xl:text-5xl">{BRAND.tagline}</h1>
          <div className="mt-5 h-px w-24 bg-accent/60" />
          <div className="mt-6 flex flex-wrap gap-2.5">
            {FEATURES.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80">
                <Icon size={14} className="text-accent" /> {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
