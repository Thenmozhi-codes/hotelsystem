import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { LogOut, PanelLeftClose, PanelLeftOpen, UtensilsCrossed, X } from 'lucide-react';

const SECTIONS = {
  '/admin': 'Overview', '/admin/users': 'People', '/admin/menu': 'Restaurant',
  '/cashier': 'Counter',
};

export default function Sidebar({ items, user, logout, open, onClose }) {
  const [mini, setMini] = useState(() => localStorage.getItem('sidebarMini') === '1');
  const toggle = () => {
    localStorage.setItem('sidebarMini', mini ? '0' : '1');
    setMini(!mini);
  };
  const hide = mini ? 'lg:hidden' : '';
  const center = mini ? 'lg:justify-center lg:px-0' : '';

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300 transition-all duration-300 lg:static lg:m-3 lg:rounded-3xl lg:shadow-2xl ${mini ? 'lg:w-20' : 'lg:w-64'} ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className={`flex h-20 items-center gap-3 px-5 ${center}`}>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-lg shadow-orange-600/40">
          <UtensilsCrossed size={20} />
        </div>
        <p className={`flex-1 text-base font-extrabold text-white ${hide}`}>Restaurant POS</p>
        <button className="lg:hidden" onClick={onClose} aria-label="Close menu"><X size={22} /></button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map(({ name, path, icon }) => (
          <div key={path}>
            {SECTIONS[path] && <p className={`px-3 pb-1 pt-4 text-xs font-semibold text-slate-400 ${hide}`}>{SECTIONS[path]}</p>}
            <NavLink
              to={path}
              end={path === '/admin' || path === '/cashier'}
              onClick={onClose}
              title={name}
              className={({ isActive }) => `relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition-colors ${center} ${isActive ? 'text-white' : 'hover:bg-white/10 hover:text-white'}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-orange-600 to-orange-700 shadow-lg shadow-orange-600/30" />}
                  <span className="relative">{icon}</span>
                  <span className={`relative ${hide}`}>{name}</span>
                </>
              )}
            </NavLink>
          </div>
        ))}
      </nav>

      <div className="space-y-2 p-3">
        <button onClick={toggle} aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'} className={`hidden w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm hover:bg-white/10 lg:flex ${center}`}>
          {mini ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
          <span className={hide}>Collapse</span>
        </button>
        <div className={`flex items-center gap-3 rounded-2xl bg-white/10 p-2.5 ${mini ? 'lg:flex-col' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-600 font-bold text-white">{user?.fullName?.[0] || '?'}</div>
          <div className={`min-w-0 flex-1 ${hide}`}>
            <p className="truncate text-sm font-bold text-white">{user?.fullName}</p>
            <p className="text-xs capitalize">{user?.roleName}</p>
          </div>
          <button onClick={logout} title="Logout" aria-label="Logout" className="cursor-pointer rounded-lg p-2 hover:bg-danger hover:text-white"><LogOut size={18} /></button>
        </div>
      </div>
    </aside>
  );
}
