import { useState } from 'react';
import { useFluidRoot } from '../shared/hooks/useFluidRoot';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronRight, LogOut, Menu, UtensilsCrossed, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ADMIN_SECTIONS, locate, sectionPath } from '../features/admin/adminNav';
import PageTransition from '../shared/ui/PageTransition';

/**
 * Admin shell: a section rail on the left (Dashboard, Purchase, Sales, Inventory, Setting, Logout)
 * and the section's tiles or the chosen screen on the right.
 */
export default function AdminLayout() {
  useFluidRoot();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const { section, page } = locate(pathname);
  const initial = user?.fullName?.trim()?.[0]?.toUpperCase() || '?';

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50">
      {open && <div className="fixed inset-0 z-20 bg-slate-950/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[min(17rem,86vw)] flex-col bg-slate-900 text-slate-300 transition-transform duration-200 lg:static lg:w-64 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[4.5rem] shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-slate-900"><UtensilsCrossed size={24} /></span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xl font-semibold text-white">HotelSystem</p>
            <p className="text-sm text-slate-400">Admin</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-[var(--tap)] w-[var(--tap)] cursor-pointer items-center justify-center rounded-full bg-white/10 active:bg-white/20 lg:hidden"><X size={22} /></button>
        </div>

        <nav aria-label="Admin sections" className="touch-scroll flex-1 space-y-1.5 p-3">
          {ADMIN_SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = s.key === section.key;
            return (
              <NavLink
                key={s.key}
                to={sectionPath(s)}
                end={!s.pages}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-14 items-center gap-3.5 rounded-xl px-4 text-[1.0625rem] font-semibold transition-colors ${active ? 'bg-white/10 text-white' : 'active:bg-white/10 active:text-white'}`}
              >
                {active && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-1.5 rounded-r bg-accent" />}
                <Icon size={24} className={active ? 'text-accent' : ''} aria-hidden="true" />
                {s.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-1.5 border-t border-white/10 p-3">
          <div className="flex items-center gap-3 px-2">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-base font-semibold text-white">{initial}</span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-semibold text-white">{user?.fullName}</p>
              <p className="text-sm capitalize text-slate-400">{user?.roleName}</p>
            </div>
          </div>
          <button type="button" onClick={logout} className="flex h-14 w-full cursor-pointer items-center gap-3.5 rounded-xl px-4 text-[1.0625rem] font-semibold transition-colors active:bg-danger active:text-white">
            <LogOut size={24} aria-hidden="true" /> Logout
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-[4.5rem] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-3 sm:px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="-ml-1 flex h-[var(--tap)] w-[var(--tap)] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-300 text-slate-700 active:bg-slate-100 lg:hidden"><Menu size={24} /></button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[1.0625rem]">
              {page ? (
                <>
                  <Link to={sectionPath(section)} className="flex h-[var(--tap)] items-center rounded-lg px-2 font-medium text-slate-500 transition-colors active:bg-slate-100 active:text-slate-900">{section.label}</Link>
                  <ChevronRight size={16} className="shrink-0 text-slate-300" aria-hidden="true" />
                  <span className="truncate font-semibold text-slate-900">{page.label}</span>
                </>
              ) : (
                <span className="font-semibold text-slate-900">{section.label}</span>
              )}
            </nav>
          </div>
          <p className="hidden shrink-0 text-base text-slate-500 md:block">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
        </header>

        <div className="touch-scroll min-h-0 flex-1 p-3 sm:p-4 lg:p-6">
          <PageTransition key={pathname}>
            <Outlet />
          </PageTransition>
        </div>
      </main>
    </div>
  );
}