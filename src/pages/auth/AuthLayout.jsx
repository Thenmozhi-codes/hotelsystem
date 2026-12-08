import { Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ChefHat, KeyRound, ShieldCheck } from 'lucide-react';
import { BRAND } from './brand';
import burger from '../../assets/login/burger.webp';
import pasta from '../../assets/login/pasta.webp';

/** Admin / Staff-passcode switch shown above both sign-in forms. */
export function AuthSwitch({ active }) {
  const tab = (id, to, label, Icon) => (
    <Link
      to={to}
      aria-current={active === id ? 'page' : undefined}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
        active === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      <Icon size={16} className={active === id ? 'text-primary' : ''} /> {label}
    </Link>
  );

  return (
    <div className="flex rounded-2xl bg-slate-100 p-1">
      {tab('admin', '/admin/login', 'Admin', ShieldCheck)}
      {tab('staff', '/common/login', 'Staff', KeyRound)}
    </div>
  );
}

/** Shared frame of the sign-in screens: brand and food on the left, the form on the right. */
export default function AuthLayout({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        style={{ '--color-primary': '#ea580c', '--color-primary-hover': '#c2410c' }}
        className="relative flex min-h-dvh flex-col overflow-hidden bg-[#fff6ec] lg:h-dvh lg:flex-row"
      >
        <div className="pointer-events-none absolute -left-24 -top-28 h-64 w-96 rotate-[-18deg] rounded-[50%] bg-gradient-to-br from-orange-400 to-orange-600" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-72 w-[36rem] rotate-[-14deg] rounded-[50%] bg-gradient-to-tr from-orange-300 to-orange-500" />
        <img src={pasta} alt="" className="pointer-events-none absolute -right-14 -top-16 hidden w-64 rotate-[28deg] drop-shadow-xl xl:block" />

        <section className="relative flex flex-col items-center justify-center px-6 pt-8 text-center lg:flex-[1.15] lg:pt-0">
          <ChefHat className="text-orange-600" size={44} strokeWidth={1.75} />
          <h1 className="mt-2 font-display text-4xl font-bold text-slate-900 lg:text-6xl">{BRAND.name}</h1>
          <p className="mt-2 text-base font-semibold text-orange-700 lg:text-lg">{BRAND.tagline}</p>
          <img src={burger} alt="Cheeseburger" className="mt-4 hidden max-h-[56vh] w-[85%] max-w-xl animate-rise object-contain drop-shadow-2xl lg:block" />
        </section>

        <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
          <main className="flex flex-1 justify-center px-5 py-6 sm:px-10">
            <div className="my-auto flex w-full justify-center">{children}</div>
          </main>
          <footer className="pb-4 text-center text-xs text-slate-600">© {new Date().getFullYear()} {BRAND.name}</footer>
        </div>
      </div>
    </MotionConfig>
  );
}
