import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useOutletContext } from 'react-router-dom';
import {
  MotionConfig, motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring, useTransform,
} from 'motion/react';
import { ChefHat, Clock3, KeyRound, ShieldCheck } from 'lucide-react';
import { BRAND } from './brand';
import { useNow } from '../../shared/hooks/useNow';
import burger from '../../assets/login/burger.webp';
import pasta from '../../assets/login/pasta.webp';

/** Pages call `fire('tap' | 'error' | 'success')` and the burger reacts. */
export const useAuthStage = () => useOutletContext();

/* ---------- Admin / Staff switch (the pill slides between the two routes) ---------- */
export function AuthSwitch({ active }) {
  const tab = (id, to, label, Icon) => (
    <Link
      to={to}
      aria-current={active === id ? 'page' : undefined}
      className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
        active === id ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <Icon size={16} className={active === id ? 'text-primary' : ''} /> {label}
    </Link>
  );

  return (
    <div className="relative flex rounded-2xl bg-slate-100 p-1">
      <motion.span
        aria-hidden="true"
        initial={{ x: active === 'staff' ? '-100%' : '100%' }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-sm ${active === 'staff' ? 'right-1' : 'left-1'}`}
      />
      {tab('admin', '/admin/login', 'Admin', ShieldCheck)}
      {tab('staff', '/common/login', 'Staff', KeyRound)}
    </div>
  );
}

/* ---------- Card: header half and entry half, split by a hairline ---------- */
/**
 * `top` is the header (switch + title). `children` is the entry area.
 * While `done` is set, `doneContent` covers the entry area and the card keeps its size.
 */
export function TicketCard({ top, children, done = false, doneContent = null, shake = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative z-10 w-full"
    >
      <div className={shake ? 'animate-shake' : ''}>
        <div className="rounded-3xl border border-slate-200 bg-white px-7 py-[clamp(1rem,3vh,1.75rem)] shadow-xl">
          {top}
          <div className="relative mt-[clamp(0.6rem,1.8vh,1rem)]">
            <div aria-hidden={done} className={`transition-opacity duration-300 ${done ? 'invisible opacity-0' : ''}`}>{children}</div>
            {done && <div className="absolute inset-0 flex items-center justify-center">{doneContent}</div>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ---------- Burger: follows the pointer, reacts to what happens in the form ---------- */
function Burger({ px, py, signal }) {
  const controls = useAnimationControls();
  const bx = useTransform(px, (v) => v * 18);
  const by = useTransform(py, (v) => v * 12);
  const br = useTransform(px, (v) => v * 3);

  useEffect(() => {
    if (!signal) return;
    if (signal.type === 'tap') controls.start({ scale: [1, 0.97, 1.025, 1], transition: { duration: 0.26 } });
    if (signal.type === 'error') controls.start({ rotate: [0, -5, 5, -3, 3, 0], x: [0, -9, 9, -5, 5, 0], transition: { duration: 0.5 } });
    if (signal.type === 'success') controls.start({ y: [0, -34, 0], scale: [1, 1.08, 1], rotate: [0, -5, 0], transition: { duration: 0.75, ease: 'easeOut' } });
  }, [signal, controls]);

  return (
    <motion.div style={{ x: bx, y: by, rotate: br }} className="hidden lg:block">
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <motion.img
          src={burger}
          alt="Cheeseburger"
          animate={controls}
          draggable={false}
          className="mx-auto h-[min(58vh,30rem)] w-auto max-w-full select-none object-contain drop-shadow-[0_28px_28px_rgb(80_40_10/0.35)]"
        />
      </motion.div>
    </motion.div>
  );
}

function ClockPill() {
  const now = useNow(15_000);
  const d = new Date(now);
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3.5 py-1.5 text-sm backdrop-blur">
      <Clock3 size={15} className="text-primary" aria-hidden="true" />
      <span className="text-slate-500">{d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      <time dateTime={d.toISOString()} className="font-semibold tabular-nums text-slate-900">
        {d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
      </time>
    </div>
  );
}

/** Shared frame of the sign-in screens. Used as a layout route, so the stage stays put when switching Admin/Staff. */
export default function AuthLayout() {
  const reduce = useReducedMotion();
  const [signal, setSignal] = useState(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 80, damping: 16 });
  const py = useSpring(rawY, { stiffness: 80, damping: 16 });
  const pastaX = useTransform(px, (v) => v * -12);
  const pastaY = useTransform(py, (v) => v * -9);

  useEffect(() => {
    if (reduce) return undefined;
    const onMove = (e) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, rawX, rawY]);

  const fire = useCallback((type) => setSignal({ type, id: Math.random() }), []);
  const ctx = useMemo(() => ({ fire }), [fire]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={{ '--color-primary': '#ea580c', '--color-primary-hover': '#c2410c' }}
        className="relative flex min-h-dvh flex-col overflow-hidden bg-[#fff6ec] lg:h-dvh"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-64 w-96 rotate-[-18deg] rounded-[50%] bg-gradient-to-br from-orange-400 to-orange-600" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-24 h-72 w-[36rem] rotate-[-14deg] rounded-[50%] bg-gradient-to-tr from-orange-300 to-orange-500" />
        <motion.img
          src={pasta}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{ x: pastaX, y: pastaY }}
          className="pointer-events-none absolute -right-14 -top-16 z-0 hidden w-56 rotate-[28deg] drop-shadow-xl lg:block xl:w-64"
        />

        <main className="relative z-10 mx-auto grid w-full max-w-[1120px] flex-1 items-center gap-6 px-6 py-6 lg:min-h-0 lg:grid-cols-[1fr_28rem] lg:gap-12 lg:py-4">
          <section className="flex min-w-0 flex-col items-center text-center">
            <ChefHat className="text-orange-600" size={40} strokeWidth={1.75} />
            <h1 className="mt-1 font-display text-4xl font-extrabold tracking-[-0.03em] text-slate-900 lg:text-6xl">{BRAND.name}</h1>
            <p className="mt-1.5 text-base font-semibold text-orange-700 lg:text-lg">{BRAND.tagline}</p>
            <div className="mt-[clamp(0.5rem,2.4vh,1.5rem)] w-full"><Burger px={px} py={py} signal={signal} /></div>
          </section>

          <div className="mx-auto w-full max-w-[28rem]">
            <Outlet context={ctx} />
          </div>
        </main>

        <footer className="relative z-10 flex items-center justify-center gap-4 pb-3 text-xs text-slate-600">
          <span>© {new Date().getFullYear()} {BRAND.name}</span>
          <ClockPill />
        </footer>
      </div>
    </MotionConfig>
  );
}
