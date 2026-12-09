import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from './Sidebar';
import PageTransition from '../shared/ui/PageTransition';
import { 
  LayoutDashboard, BarChart3, 
  Users, UserRound,
  UtensilsCrossed, 
  TableProperties, 
  Settings, 
  LogOut, 
  Menu,
  X,
  ReceiptText, Receipt,
  History
} from 'lucide-react';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const isKioskOrder = location.pathname === '/cashier/take-order';

  let navItems = [];
  if (user?.roleName === 'admin') {
    navItems = [
      { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
      { name: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
      { name: 'Users', path: '/admin/users', icon: <Users size={20} /> },
      { name: 'Customers', path: '/admin/customers', icon: <UserRound size={20} /> },
      { name: 'Menu & Categories', path: '/admin/menu', icon: <UtensilsCrossed size={20} /> },
      { name: 'Tables', path: '/admin/tables', icon: <TableProperties size={20} /> },
      { name: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> },
    ];
  } else if (user?.roleName === 'cashier') {
    navItems = [
      { name: 'Pending Orders', path: '/cashier', icon: <ReceiptText size={20} /> },
      { name: 'Take Order', path: '/cashier/take-order', icon: <Receipt size={20} /> },
      { name: 'Invoice History', path: '/cashier/history', icon: <History size={20} /> },
    ];
  }

  const firstName = user?.fullName?.split(' ')[0];
  const initial = user?.fullName?.trim()?.[0]?.toUpperCase() || '?';
  const roleLabel = user?.roleName === 'admin' ? 'Admin' : 'Cashier';

  return (
    <div className="h-screen w-full overflow-hidden bg-slate-50 flex">
      {/* The take-order route is a dedicated kiosk workspace. */}
      {!isKioskOrder && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {!isKioskOrder && <Sidebar items={navItems} user={user} logout={logout} open={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />}

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {!isKioskOrder && <header className="h-16 shrink-0 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-semibold text-slate-800 hidden sm:block">
              Welcome back, {firstName}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <p className="hidden md:block text-sm text-slate-500">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
            <div className="flex items-center gap-3 lg:hidden">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">{user?.fullName}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.roleName}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary text-white font-display font-semibold flex items-center justify-center">
                {initial}
              </div>
            </div>
          </div>
        </header>}

        <div className={`min-h-0 flex-1 ${isKioskOrder ? 'overflow-hidden p-0' : 'overflow-auto p-4 lg:p-8'}`}>
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </div>
      </main>
    </div>
  );
}
