import { useEffect, useRef, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, LockOpen } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthSwitch, TicketCard, useAuthStage } from './auth/AuthLayout';
import Keypad from './auth/Keypad';
import Welcome from './auth/Welcome';
import { firstName, roleHome } from './auth/brand';

const MAX_LENGTH = 10;

export default function CommonLogin() {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [pressed, setPressed] = useState('');
  const [welcome, setWelcome] = useState(null);
  const celebrating = useRef(false); // keeps the auto-redirect away until the welcome moment has played
  const timers = useRef([]);
  const { loginWithPasscode, user } = useAuth();
  const { fire } = useAuthStage();
  const navigate = useNavigate();

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const handleDigit = (digit) => {
    if (loading || welcome || passcode.length >= MAX_LENGTH) return;
    setPasscode((prev) => prev + digit);
    setError('');
    fire('tap');
  };

  const handleErase = () => {
    setPasscode((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPasscode('');
    setError('');
  };

  const handleSubmit = async () => {
    if (!passcode || loading || welcome) return;
    setError('');
    setLoading(true);
    celebrating.current = true;

    try {
      const userData = await loginWithPasscode(passcode);
      const home = roleHome(userData.roleName);
      const destination = home || { path: '/common/login', label: 'the app' };
      setWelcome({ name: firstName(userData), label: destination.label });
      fire('success');
      later(() => navigate(destination.path), 1100);
    } catch (err) {
      celebrating.current = false;
      setError(err.response?.data?.message || 'Invalid passcode');
      setPasscode('');
      setShake(true);
      fire('error');
      later(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  // Physical keyboard: digits type, Backspace erases, Esc clears, Enter unlocks. The matching key lights up.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const isDigit = /^\d$/.test(e.key);
      if (isDigit) handleDigit(e.key);
      else if (e.key === 'Backspace') handleErase();
      else if (e.key === 'Escape') handleClear();
      else if (e.key === 'Enter' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) handleSubmit();
      else return;
      if (isDigit || e.key === 'Backspace' || e.key === 'Escape') {
        setPressed(e.key);
        later(() => setPressed(''), 140);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (user && !celebrating.current) {
    const home = roleHome(user.roleName);
    if (home) return <Navigate to={home.path} replace />;
  }

  const slots = Math.max(4, passcode.length);
  const hasError = Boolean(error);

  const top = (
    <>
      <AuthSwitch active="staff" />
      <div className="mt-[clamp(0.75rem,2.4vh,1.25rem)] text-center">
        <h2 className="text-2xl font-extrabold text-slate-900">Staff login</h2>
        <div className="mt-0.5 min-h-5 text-sm leading-snug text-balance" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={hasError ? 'error' : welcome ? 'ok' : 'hint'}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={hasError ? 'font-semibold text-danger' : 'text-slate-500'}
            >
              {hasError ? error : welcome ? 'Signed in' : 'Enter your passcode'}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </>
  );

  return (
    <TicketCard
      top={top}
      shake={shake}
      done={Boolean(welcome)}
      doneContent={welcome && <Welcome name={welcome.name} destination={welcome.label} />}
    >
      <div
        role="img"
        aria-label={`${passcode.length} digit${passcode.length === 1 ? '' : 's'} entered`}
        className="mb-[clamp(0.6rem,1.8vh,1rem)] flex h-[clamp(2.5rem,5.4vh,3.25rem)] items-center justify-center gap-3 rounded-2xl bg-slate-50"
      >
        {Array.from({ length: slots }, (_, i) =>
          i < passcode.length ? (
            <span key={`f${i}`} className="h-3.5 w-3.5 animate-scale-in rounded-full bg-primary shadow-md shadow-primary/40" />
          ) : (
            <span key={`e${i}`} className={`h-3.5 w-3.5 rounded-full border-2 transition-colors ${hasError ? 'border-danger/50' : 'border-slate-300'}`} />
          ),
        )}
      </div>

      <Keypad
        onDigit={handleDigit}
        onClear={handleClear}
        onErase={handleErase}
        disabled={loading}
        canErase={passcode.length > 0}
        pressed={pressed}
      />

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading || passcode.length === 0}
        className="mt-[clamp(0.6rem,1.8vh,1rem)] flex h-[clamp(2.75rem,6.4vh,3.5rem)] w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.2),0_10px_18px_-8px_rgb(234_88_12/0.6)] transition-all duration-150 hover:bg-primary-hover active:translate-y-px active:shadow-[inset_0_-1px_0_rgb(0_0_0/0.2)] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
      >
        {loading ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        ) : (
          <>
            {passcode.length > 0 ? <LockOpen size={19} strokeWidth={2.5} /> : <Check size={19} strokeWidth={3} className="opacity-0" />}
            <span>Unlock</span>
          </>
        )}
      </button>
    </TicketCard>
  );
}
