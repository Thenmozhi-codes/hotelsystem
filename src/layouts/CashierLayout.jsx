import { useEffect, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, History, LogOut, Maximize, ReceiptText, RefreshCw, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import CashierHeader from '../features/cashier/components/CashierHeader';
import KioskClock from '../shared/ui/KioskClock';
import PageTransition from '../shared/ui/PageTransition';

function Tile({ label, Icon, primary, active, hint, onClick, disabled }) {
  const look = primary
    ? 'border-transparent bg-gradient-to-b from-orange-600 to-orange-700 text-white shadow-md hover:brightness-110'
    : active
      ? 'border-orange-600 bg-orange-50 text-orange-700 shadow-sm'
      : 'border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={hint ? `${label} (${hint})` : label}
      className={`relative flex h-[58px] min-w-[5.2rem] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-3 transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${look}`}
    >
      <Icon size={20} strokeWidth={2.2} />
      <span className="text-[11px] font-bold leading-none">{label}</span>
      {hint && <span className="absolute right-1 top-0.5 hidden text-[9px] font-bold opacity-60 lg:block">{hint}</span>}
    </button>
  );
}

const TITLES = {
  '/cashier': 'Pending Orders',
  '/cashier/take-order': 'Take Order',
  '/cashier/history': 'Invoice History',
};

/**
 * Kiosk shell for the cashier PC: one top bar (logo, page navigation, bell, tools, user) over the page.
 * The bottom dock has Pending / Take Order / History (F1 / F2 / F3), Refresh, Full screen and Log out.
 * Take Order draws its own title row.
 */
export default function CashierLayout() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isHome = pathname === '/cashier';
  const isOrder = pathname === '/cashier/take-order';
  const title = TITLES[pathname] ?? 'Cashier';

  const go = useMemo(() => ({
    billing: () => navigate('/cashier'),
    order: () => navigate('/cashier/take-order'),
    history: () => navigate('/cashier/history'),
  }), [navigate]);

  useEffect(() => {
    const onKey = (e) => {
      const map = { F1: go.billing, F2: go.order, F3: go.history };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-white">
      <CashierHeader />

      {!isOrder && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {!isHome && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm active:scale-95 hover:bg-slate-50"
              >
                <ArrowLeft size={18} /> Back
              </button>
            )}
            <span className="h-9 w-1 shrink-0 rounded-full bg-orange-600" />
            <h1 className="truncate text-2xl font-extrabold leading-tight text-slate-900">{title}</h1>
          </div>
          <KioskClock />
        </div>
      )}

      <main className={`min-h-0 flex-1 overflow-auto ${isOrder ? 'bg-white p-0' : 'bg-slate-50 p-4 lg:p-6'}`}>
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <nav className="shrink-0 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2.5 shadow-[0_-4px_14px_rgba(60,40,20,0.06)]" aria-label="Cashier shortcuts">
        <div className="mx-auto flex w-max items-center gap-2">
          <Tile label="Pending" Icon={ReceiptText} hint="F1" primary={isHome} onClick={go.billing} />
          <Tile label="Take Order" Icon={Utensils} hint="F2" primary={isOrder} onClick={go.order} />
          <Tile label="History" Icon={History} hint="F3" primary={pathname === '/cashier/history'} onClick={go.history} />
          <span className="mx-1 h-9 w-px bg-slate-200" />
          <Tile label="Refresh" Icon={RefreshCw} onClick={() => { queryClient.invalidateQueries(); toast.success('Refreshed'); }} />
          <Tile label="Full" Icon={Maximize} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} />
          <Tile label="Log out" Icon={LogOut} onClick={logout} />
        </div>
      </nav>
    </div>
  );
}
