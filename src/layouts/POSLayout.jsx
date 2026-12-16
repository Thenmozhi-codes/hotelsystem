import { tokenOf } from '../shared/lib/takeawayToken';
import { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { LogOut, Wifi, WifiOff, BellRing, ChefHat, Computer, Search, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import bellAudio from '../assets/audio/bell.wav';
import KioskClock from '../shared/ui/KioskClock';
import FullPage from '../shared/ui/FullPage';
import { useServerStore } from '../features/server/store';
import { useKitchenStore } from '../features/kitchen/store';
import ServerDock from '../features/server/components/ServerDock';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'U';

export default function POSLayout({ roleType }) {
  const { user, logout } = useAuth();
  const { socket, isConnected } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  // The cashier gets the waiter's screens (same header, dock and colours); the extras are added by ServerPage / ServerDock.
  const isServer = roleType === 'server' || roleType === 'cashier';
  const serverView = useServerStore((st) => st.view);
  const serverMode = useServerStore((st) => st.mode);
  const tableQuery = useServerStore((st) => st.tableQuery);
  const setTableQuery = useServerStore((st) => st.setTableQuery);
  const { pathname } = useLocation();
  // Phones: on the Tables screen the header IS the search bar (no title, no clock), so the tables get more room.
  const showSearch = isServer && serverView === 'tables' && serverMode === 'dinein' && pathname !== '/cashier/history';

  // Maroon colour theme for the server POS only (see index.css).
  useEffect(() => {
    if (!isServer) return;
    document.body.dataset.theme = 'maroon';
    return () => { delete document.body.dataset.theme; };
  }, [isServer]);

  // Handle click outside to close the user menu (notifications are a full page now, so they need no click-outside)
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const playBell = () => {
    if (roleType === 'kitchen' && !useKitchenStore.getState().soundOn) return;
    try {
      const audio = new Audio(bellAudio);
      audio.play().catch(e => console.log('Audio autoplay blocked', e));
    } catch (e) {}
  };

  useEffect(() => {
    if (!socket) return;

    const handleNewKot = (data) => {
      // Kitchen specific notification
      if (roleType === 'kitchen') {
        const title = `New KOT #${data.kotNumber}`;
        const desc = `Table: ${data.tableNo} - ${data.kot?.items?.length || 0} items`;
        
        setNotifications(prev => [{
          id: Date.now(),
          title,
          desc,
          items: data.kot?.items || [],
          time: new Date(),
          unread: true
        }, ...prev]);

        toast(title, { description: desc, icon: '🔔' });
        playBell();
      }
    };

    const handleKotStatus = (data) => {
      // Server specific notification
      if (roleType === 'server' || roleType === 'cashier') {
        if (data.status === 'ready' || data.status === 'preparing') {
          const title = `KOT #${data.kot?.kot_number || data.kotId} is ${data.status.toUpperCase()}`;
          const desc = `Table: ${data.kot?.table_no || tokenOf(data.kot) || 'Takeaway'}`;

          setNotifications(prev => [{
            id: Date.now(),
            title,
            desc,
            items: data.kot?.items || [],
            status: data.status,
            time: new Date(),
            unread: true
          }, ...prev]);

          toast.success(title, { description: desc });
          playBell();
        }
      }
    };

    socket.on('kot:generated', handleNewKot);
    socket.on('kot:status_changed', handleKotStatus);

    return () => {
      socket.off('kot:generated', handleNewKot);
      socket.off('kot:status_changed', handleKotStatus);
    };
  }, [socket, roleType]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const clearAll = () => {
    setNotifications([]);
    setShowDropdown(false);
  };

  return (
    <div className="h-dvh bg-slate-100 flex flex-col overflow-hidden">
      {/* Top Navbar (hidden on the waiter's Take Order screen so the menu gets the full height) */}
      {!(isServer && serverView === 'order') && (
      <header className={`flex items-center justify-between gap-2 px-3 sm:px-4 lg:px-6 shrink-0 z-20 ${isServer ? 'h-14 bg-white text-slate-900 border-b border-slate-200 md:h-20' : 'h-12 bg-slate-900 text-white border-b border-white/10'}`}>
        {isServer ? (
          <>
          {showSearch && (
            <label className="flex h-10 min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-slate-900 focus-within:bg-white focus-within:ring-2 focus-within:ring-accent/30 md:hidden">
              <Search size={18} className="mr-2 shrink-0 text-slate-400" />
              <input value={tableQuery} onChange={(e) => setTableQuery(e.target.value)} placeholder="Search table…" className="min-w-0 flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400" />
              {tableQuery && <button type="button" aria-label="Clear search" onClick={() => setTableQuery('')} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 active:bg-slate-200"><X size={15} /></button>}
            </label>
          )}
          <div className={`min-w-0 items-center gap-3 ${showSearch ? 'hidden md:flex' : 'flex'}`}>
            <span className="h-7 w-1 shrink-0 rounded-full bg-orange-600 md:h-11" />
            <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold leading-tight text-slate-900 sm:text-[28px]">
              {pathname === '/cashier/history' ? 'History' : serverView === 'tables' ? 'Table Management' : serverView === 'orders' ? 'Open Orders' : serverView === 'billing' ? 'Payment' : 'Take Order'}
            </h1>
            </div>
          </div>
          </>
        ) : (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-white font-display font-semibold text-sm">
            {roleType === 'kitchen' && <ChefHat size={18} className="text-white" />}
            {roleType === 'server' && <Computer size={18} className="text-white" />}
            {roleType === 'cashier' && <Computer size={18} className="text-white" />}
            <span className="hidden sm:inline">POS System</span>
          </div>
          
          <div className="h-6 w-px bg-white/30 mx-2 hidden sm:block"></div>
          
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium bg-white/15 px-2.5 py-1 rounded-full">
            {isConnected ? (
              <><Wifi size={13} className="text-success" /> <span className="text-white/80">Online</span></>
            ) : (
              <><WifiOff size={13} className="text-danger" /> <span className="text-danger animate-pulse">Offline</span></>
            )}
          </div>
        </div>
        )}

        <div className="flex items-center gap-3 sm:gap-4">
          {(isServer || roleType === 'kitchen') && <span className={isServer ? 'hidden sm:block' : undefined}><KioskClock compact={!isServer} /></span>}
          {/* Notification Center: the bell opens a full page (see below) */}
          <button
            type="button"
            onClick={() => {
              setShowDropdown(true);
              markAllRead();
            }}
            aria-label="Notifications"
            className={`relative flex items-center justify-center transition-colors rounded-full ${isServer ? 'h-10 w-10 md:h-[var(--tap)] md:w-[var(--tap)]' : 'h-9 w-9'} ${isServer ? 'border border-slate-200 bg-white text-slate-600 shadow-sm active:text-orange-600' : 'text-white/80 bg-white/10 active:text-white active:bg-white/20'}`}
          >
            <BellRing size={isServer ? 22 : 17} />
            {unreadCount > 0 && (
              <span className={`absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-danger text-white text-xs font-bold rounded-full border-2 flex items-center justify-center ${isServer ? 'border-white' : 'border-slate-900'}`}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isServer ? (
            <div className="flex items-center gap-3 py-1 pl-1 pr-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-sm font-extrabold md:h-11 md:w-11 text-white shadow-md shadow-orange-500/30">
                {initials(user?.fullName)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-bold leading-tight text-slate-900">{user?.fullName}</span>
                <span className="block text-xs capitalize text-slate-500">{user?.roleName}</span>
              </span>
            </div>
          ) : (
          <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold leading-tight text-white">{user?.fullName}</p>
              <p className="text-[10px] font-medium leading-tight text-white/80 capitalize">{user?.roleName}</p>
            </div>
            <div className='sm:hidden flex flex-col  '>
              <h5 className="text-sm capitalize font-semibold text-white">{user?.fullName}</h5>
              <span className="text-xs capitalize font-medium text-white/80">{user?.roleName}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className="flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white transition-colors cursor-pointer active:bg-white/25"
            >
              <LogOut size={15} /> <span className="hidden md:inline">Log out</span>
            </button>
          </div>
          )}
        </div>
      </header>
      )}

      {/* Main Content Area (Scrollable) */}
      <main className="touch-scroll flex-1 bg-slate-100 relative">
        <Outlet />
      </main>

      {isServer && <ServerDock />}

      {showDropdown && (
        <FullPage
          title="Notifications"
          description={notifications.length ? `${notifications.length} so far` : undefined}
          icon={<BellRing size={24} />}
          size="md"
          card={false}
          onClose={() => setShowDropdown(false)}
          actions={notifications.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="h-[var(--tap)] cursor-pointer rounded-xl border border-slate-300 bg-white px-5 text-base font-semibold text-slate-700 transition-colors active:bg-slate-100"
            >
              Clear all
            </button>
          )}
        >
          {notifications.length === 0 ? (
            <div className="flex min-h-[50dvh] flex-col items-center justify-center text-center text-slate-400">
              <BellRing size={56} className="mb-3 opacity-30" />
              <p className="text-xl">No new notifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className={`rounded-2xl border p-4 ${notif.unread ? 'border-primary/30 bg-primary/5' : 'border-slate-200 bg-white'}`}
                >
                  <div className="mb-1 flex items-start justify-between">
                    <h4 className="text-lg font-bold text-slate-800">{notif.title}</h4>
                    <span className="ml-2 shrink-0 text-sm text-slate-400">
                      {formatDistanceToNow(notif.time, { addSuffix: true })}
                    </span>
                  </div>

                  <p className="mb-2 text-base font-semibold text-slate-600">{notif.desc}</p>

                  {notif.items && notif.items.length > 0 && (
                    <div className="space-y-1 rounded-lg bg-slate-100 p-3">
                      {notif.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-base">
                          <span className="truncate pr-2 text-slate-700">
                            {item.quantity || item.qty}x{' '}
                            {item.item_name || item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </FullPage>
      )}
    </div>
  );
}