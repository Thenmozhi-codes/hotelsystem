import { useEffect, useRef, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, User, Eye, EyeOff, ArrowRight, TriangleAlert } from 'lucide-react';
import { AuthSwitch, TicketCard, useAuthStage } from './auth/AuthLayout';
import Welcome from './auth/Welcome';
import { firstName, greeting, roleHome } from './auth/brand';

const fieldClass = 'peer w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15';
const iconClass = 'pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors peer-focus:text-primary';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [shake, setShake] = useState(false);
  const [welcome, setWelcome] = useState(null);
  const [hello] = useState(() => greeting());
  const celebrating = useRef(false); // keeps the auto-redirect away until the welcome moment has played
  const timers = useRef([]);
  const { login, user } = useAuth();
  const { fire } = useAuthStage();
  const navigate = useNavigate();

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  // If already logged in, go straight to the matching dashboard
  if (user && !celebrating.current) {
    const home = roleHome(user.roleName);
    if (home) return <Navigate to={home.path} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || welcome) return;
    setError('');
    setLoading(true);
    celebrating.current = true;

    try {
      const userData = await login(username, password);
      const destination = roleHome(userData.roleName) || { path: '/admin/login', label: 'the app' };
      setWelcome({ name: firstName(userData), label: destination.label });
      fire('success');
      later(() => navigate(destination.path), 1100);
    } catch (err) {
      celebrating.current = false;
      setError(err.response?.data?.message || 'Invalid username or password');
      setShake(true);
      fire('error');
      later(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  const top = (
    <>
      <AuthSwitch active="admin" />
      <div className="mt-[clamp(0.75rem,2.4vh,1.25rem)]">
        <h2 className="text-3xl font-extrabold text-slate-900">{hello}</h2>
        <p className="mt-0.5 text-slate-500">Sign in to manage your restaurant</p>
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
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-slate-700">Username</label>
          <div className="relative">
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`${fieldClass} pr-4`}
              placeholder="Enter your username"
              autoComplete="username"
              required
              autoFocus
            />
            <User className={iconClass} />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={(e) => setCapsLock(e.getModifierState?.('CapsLock') ?? false)}
              onBlur={() => setCapsLock(false)}
              className={`${fieldClass} pr-12`}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            <Lock className={iconClass} />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-4 text-slate-400 transition-colors hover:text-slate-600"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
          {capsLock && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <TriangleAlert size={14} /> Caps Lock is on
            </p>
          )}
        </div>

        {error && (
          <div role="alert" className="flex animate-fade-in items-center gap-2.5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm font-medium text-danger">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex h-[3.25rem] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.2),0_10px_18px_-8px_rgb(234_88_12/0.6)] transition-all duration-150 hover:bg-primary-hover active:translate-y-px active:shadow-[inset_0_-1px_0_rgb(0_0_0/0.2)] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">Forgot your password? Ask your administrator to reset it.</p>
    </TicketCard>
  );
}
