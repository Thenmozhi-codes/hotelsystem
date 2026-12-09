import { useEffect, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, History, LogOut, Maximize, ReceiptText, RefreshCw, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import CashierHeader from '../features/cashier/components/CashierHeader';
import KioskClock from '../shared/ui/KioskClock';
import PageTransition from '../shared/ui/PageTransition';

function Tile({ label, Icon, active, hint, onClick, disabled, danger }) {
  const look = active
    ? 'bg-slate-900 text-white'
    : danger
      ? 'text-slate-600 hover:bg-danger/10 hover:text-danger'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      title={hint ? `${label} (${hint})` : label}
      className={`relative flex h-[58px] min-w-[5.2rem] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-3 transition-colors active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${look}`}
    >
      <Icon size={20} strokeWidth={2} className={active ? 'text-accent' : ''} />
      <span className="text-xs font-semibold leading-none">{label}</span>
      {hint && <span className={`absolute right-1.5 top-1 hidden text-[10px] font-semibold lg:block ${active ? 'text-white/50' : 'text-slate-300'}`}>{hint}</span>}
    </button>
  );
}

const TITLES = {
  '/cashier': 'Pending orders',
  '/cashier/take-order': 'Take order',
  '/cashier/history': 'Invoice history',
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
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-50">
      <CashierHeader />

      {!isOrder && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {!isHome && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors active:scale-95 hover:bg-slate-50"
              >
                <ArrowLeft size={18} /> Back
              </button>
            )}
            <h1 className="truncate text-2xl font-bold leading-tight text-slate-900">{title}</h1>
          </div>
          <KioskClock />
        </div>
      )}

      <main className={`min-h-0 flex-1 overflow-auto ${isOrder ? 'bg-white p-0' : 'bg-slate-50 p-4 lg:p-6'}`}>
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <nav className="shrink-0 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2" aria-label="Cashier shortcuts">
        <div className="mx-auto flex w-max items-center gap-2">
          <Tile label="Pending" Icon={ReceiptText} hint="F1" active={isHome} onClick={go.billing} />
          <Tile label="Take order" Icon={Utensils} hint="F2" active={isOrder} onClick={go.order} />
          <Tile label="History" Icon={History} hint="F3" active={pathname === '/cashier/history'} onClick={go.history} />
          <span className="mx-1 h-9 w-px bg-slate-200" />
          <Tile label="Refresh" Icon={RefreshCw} onClick={() => { queryClient.invalidateQueries(); toast.success('Refreshed'); }} />
          <Tile label="Full screen" Icon={Maximize} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} />
          <Tile label="Log out" Icon={LogOut} danger onClick={logout} />
        </div>
      </nav>
    </div>
  );
}
