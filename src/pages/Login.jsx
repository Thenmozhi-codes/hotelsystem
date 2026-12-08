import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, User, Eye, EyeOff, ArrowRight, TriangleAlert } from 'lucide-react';
import AuthLayout, { AuthSwitch } from './auth/AuthLayout';
import { greeting } from './auth/brand';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const [welcome] = useState(() => greeting());
    const { login, user } = useAuth();
    const navigate = useNavigate();

    // If already logged in, redirect to respective dashboard
    if (user) {
        switch (user.roleName) {
            case 'admin':
                return <Navigate to="/admin" replace />;
            case 'server':
                return <Navigate to="/server" replace />;
            case 'kitchen':
                return <Navigate to="/kitchen" replace />;
            case 'cashier':
                return <Navigate to="/cashier" replace />;
            default:
                break;
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(username, password);
            switch (user.roleName) {
                case 'admin':
                    navigate('/admin');
                    break;
                case 'server':
                    navigate('/server');
                    break;
                case 'kitchen':
                    navigate('/kitchen');
                    break;
                case 'cashier':
                    navigate('/cashier');
                    break;
                default:
                    navigate('/admin/login');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid username or password');
        } finally {
            setLoading(false);
        }
    };

  const fieldClass = 'w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

  return (
    <AuthLayout>
      <div className="w-full max-w-md animate-rise rounded-3xl border border-slate-200 bg-white p-8 shadow-xl sm:p-10">
        <AuthSwitch active="admin" />

        <div className="mb-8 mt-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-primary">{welcome}</p>
          <h2 className="text-3xl font-semibold text-slate-900">Welcome back</h2>
          <p className="mt-1 text-slate-500">Sign in to manage your restaurant</p>
        </div>

        {error && (
          <div className="mb-6 flex animate-shake items-center gap-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3.5 text-sm text-danger">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">Username</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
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
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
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

          <button
            type="submit"
            disabled={loading}
            className="group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-hover py-3.5 font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">Forgot your password? Ask your administrator to reset it.</p>
      </div>
    </AuthLayout>
  );
}
