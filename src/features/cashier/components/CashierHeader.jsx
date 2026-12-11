import { Bell, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { useActiveOrders } from '../../orders/hooks';
import KioskClock from '../../../shared/ui/KioskClock';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'U';

const iconBtn = 'relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95';

/** Top bar of the cashier screens: logo, food-ready bell and the signed-in user. Page links are in the bottom dock. */
export default function CashierHeader({ pageTitle = '', showClock = Boolean(pageTitle) }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const orders = useActiveOrders().data ?? [];
  const readyCount = orders.filter((o) => o.items?.some((i) => i.status === 'ready')).length;
  const isAdmin = user?.roleName === 'admin';

  return (
    <header className="z-20 flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-5">
      <button type="button" onClick={() => navigate('/cashier/take-order')} className="flex shrink-0 cursor-pointer items-center gap-2" aria-label="HotelSystem home">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-accent">
          <UtensilsCrossed size={20} />
        </span>
        <span className="hidden text-lg font-bold tracking-tight text-slate-900 sm:block">HotelSystem</span>
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        {pageTitle && <h1 className="truncate text-lg font-bold leading-tight text-slate-900 sm:text-xl">{pageTitle}</h1>}
        {isAdmin && (
          <NavLink to="/admin" className="ml-auto inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            <ShieldCheck size={18} /> <span className="hidden lg:inline">Admin</span>
          </NavLink>
        )}
      </div>

      {showClock && <div className="shrink-0 scale-[0.82] origin-right sm:scale-90 lg:scale-100"><KioskClock /></div>}

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
        <button
          type="button"
          className={iconBtn}
          title={readyCount ? `${readyCount} ${readyCount === 1 ? 'table has' : 'tables have'} food ready` : 'No food waiting'}
          aria-label="Food ready notifications"
          onClick={() => navigate('/cashier/take-order')}
        >
          <Bell size={19} />
          {readyCount > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-st-ready px-1 text-[11px] font-bold text-white">{readyCount}</span>}
        </button>
        <span className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
        <div className="flex items-center gap-2.5 pl-1">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">{initials(user?.fullName)}</span>
          <span className="hidden text-left lg:block">
            <span className="block text-sm font-semibold leading-tight text-slate-900">{user?.fullName}</span>
            <span className="block text-xs capitalize text-slate-500">{user?.roleName}</span>
          </span>
        </div>
      </div>
    </header>
  );
}