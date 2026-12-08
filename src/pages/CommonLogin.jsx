import { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Delete, Check, X } from 'lucide-react';
import AuthLayout, { AuthSwitch } from './auth/AuthLayout';

export default function CommonLogin() {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const { loginWithPasscode, user } = useAuth();
  const navigate = useNavigate();

  const handleDigit = (digit) => {
    if (passcode.length < 10) {
      setPasscode(prev => prev + digit);
      setError('');
    }
  };

  const handleErase = () => {
    setPasscode(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPasscode('');
    setError('');
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = async () => {
    if (!passcode || loading) return;
    setError('');
    setLoading(true);

    try {
      const userData = await loginWithPasscode(passcode);
      switch (userData.roleName) {
        case 'admin': navigate('/admin'); break;
        case 'server': navigate('/server'); break;
        case 'kitchen': navigate('/kitchen'); break;
        case 'cashier': navigate('/cashier'); break;
        default: navigate('/common/login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid passcode');
      setPasscode('');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  // Physical keyboard: digits type, Backspace erases, Esc clears, Enter unlocks.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) handleDigit(e.key);
      else if (e.key === 'Backspace') handleErase();
      else if (e.key === 'Escape') handleClear();
      else if (e.key === 'Enter' && !(e.target instanceof HTMLElement && e.target.closest('button, a'))) handleSubmit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (user) {
    switch (user.roleName) {
      case 'admin': return <Navigate to="/admin" replace />;
      case 'server': return <Navigate to="/server" replace />;
      case 'kitchen': return <Navigate to="/kitchen" replace />;
      case 'cashier': return <Navigate to="/cashier" replace />;
      default: break;
    }
  }

  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const digitClass = 'flex h-16 w-16 cursor-pointer select-none touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-white font-display text-2xl font-semibold text-slate-800 shadow-sm transition-all duration-150 hover:border-primary/50 hover:shadow-md active:scale-95 active:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40 sm:h-[4.5rem] sm:w-[4.5rem] [@media(max-height:800px)]:h-14 [@media(max-height:800px)]:w-14';
  const sideClass = 'flex h-16 w-16 cursor-pointer select-none touch-manipulation items-center justify-center rounded-full border shadow-sm transition-all duration-150 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:h-[4.5rem] sm:w-[4.5rem] [@media(max-height:800px)]:h-14 [@media(max-height:800px)]:w-14';

  return (
    <AuthLayout>
      <div className="w-full max-w-sm animate-rise touch-manipulation rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 [@media(max-height:800px)]:p-5 sm:[@media(max-height:800px)]:p-5">
        <AuthSwitch active="staff" />

        <div className="mb-4 mt-5 text-center">
          <h2 className="text-2xl font-semibold text-slate-900">Staff Login</h2>
          <p className="mt-0.5 text-sm text-slate-500">Enter your passcode</p>
        </div>

        {/* Passcode display */}
        <div className={`mb-5 flex flex-col items-center ${shake ? 'animate-shake' : ''}`}>
          <div className="mb-1.5 flex h-8 items-center justify-center gap-3">
            {passcode.length === 0
              ? [0, 1, 2, 3].map((i) => <div key={i} className="h-4 w-4 rounded-full border-2 border-slate-300" />)
              : passcode.split('').map((_, i) => (
                  <div key={i} className="h-4 w-4 animate-scale-in rounded-full bg-primary shadow-md shadow-primary/40" />
                ))}
          </div>
          <div className="h-6">
            {error && (
              <div className="flex animate-fade-in items-center gap-1.5 rounded-xl border border-danger/30 bg-danger/10 px-3 py-1 text-xs text-danger sm:text-sm">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 justify-items-center gap-3 [@media(max-height:800px)]:gap-2.5">
          {digits.map((d) => (
            <button key={d} onClick={() => handleDigit(String(d))} disabled={loading} className={digitClass}>{d}</button>
          ))}

          <button onClick={handleClear} disabled={loading} title="Clear (Esc)" aria-label="Clear" className={`${sideClass} border-danger/30 bg-danger/10 text-danger hover:bg-danger/15`}>
            <X size={22} strokeWidth={2.5} />
          </button>
          <button onClick={() => handleDigit('0')} disabled={loading} className={digitClass}>0</button>
          <button onClick={handleErase} disabled={loading || passcode.length === 0} title="Erase (Backspace)" aria-label="Erase" className={`${sideClass} border-amber-300/60 bg-amber-50 text-amber-700 hover:bg-amber-100`}>
            <Delete size={22} strokeWidth={2} />
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || passcode.length === 0}
          className="mt-4 flex w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-hover py-3.5 text-base font-bold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {loading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <>
              <span>Unlock</span>
              <Check size={20} strokeWidth={3} />
            </>
          )}
        </button>
      </div>
    </AuthLayout>
  );
}
