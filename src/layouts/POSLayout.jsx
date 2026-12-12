import { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { LogOut, Wifi, WifiOff, BellRing, ChefHat, Computer, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import bellAudio from '../assets/audio/bell.wav';
import KioskClock from '../shared/ui/KioskClock';
import { useServerStore } from '../features/server/store';
import { useKitchenStore } from '../features/kitchen/store';
import ServerDock from '../features/server/components/ServerDock';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'U';

export default function POSLayout({ roleType }) {
  const { user, logout } = useAuth();
  const { socket, isConnected } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const isServer = roleType === 'server';
  const serverView = useServerStore((st) => st.view);

  // Maroon colour theme for the server POS only (see index.css).
  useEffect(() => {
    if (!isServer) return;
    document.body.dataset.theme = 'maroon';
    return () => { delete document.body.dataset.theme; };
  }, [isServer]);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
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
          const desc = `Table: ${data.kot?.table_no || 'Takeaway'}`;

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
    <div className="h-screen bg-slate-100 flex flex-col overflow-hidden">
      {/* Top Navbar (hidden on the waiter's Take Order screen so the menu gets the full height) */}
      {!(isServer && serverView === 'order') && (
      <header className={`flex items-center justify-between gap-2 px-3 sm:px-4 lg:px-6 shrink-0 z-20 ${isServer ? 'h-20 bg-white text-slate-900 border-b border-slate-200' : 'h-[4.25rem] bg-slate-900 text-white border-b border-white/10'}`}>
        {isServer ? (
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-11 w-1 shrink-0 rounded-full bg-orange-600" />
            <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold leading-tight text-slate-900 sm:text-[28px]">
              {serverView === 'tables' ? 'Table Management' : serverView === 'orders' ? 'Open Orders' : 'Take Order'}
            </h1>
            </div>
          </div>
        ) : (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-white font-display font-semibold text-xl">
            {roleType === 'kitchen' && <ChefHat size={28} className="text-white" />}
            {roleType === 'server' && <Computer size={28} className="text-white" />}
            {roleType === 'cashier' && <Computer size={28} className="text-white" />}
            <span className="hidden sm:inline">POS System</span>
          </div>
          
          <div className="h-6 w-px bg-white/30 mx-2 hidden sm:block"></div>
          
          <div className="hidden sm:flex items-center gap-2 text-base font-medium bg-white/15 px-3.5 py-1.5 rounded-full">
            {isConnected ? (
              <><Wifi size={16} className="text-success" /> <span className="text-white/80">Online</span></>
            ) : (
              <><WifiOff size={16} className="text-danger" /> <span className="text-danger animate-pulse">Offline</span></>
            )}
          </div>
        </div>
        )}

        <div className="flex items-center gap-3 sm:gap-4">
          {(isServer || roleType === 'kitchen') && <KioskClock compact={!isServer} />}
          {/* Notification Center */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => {
                setShowDropdown(!showDropdown);
                if (!showDropdown) markAllRead();
              }}
              aria-label="Notifications"
              className={`relative flex h-[var(--tap)] w-[var(--tap)] items-center justify-center transition-colors rounded-full ${isServer ? (showDropdown ? 'bg-orange-100 text-orange-600' : 'border border-slate-200 bg-white text-slate-600 shadow-sm active:text-orange-600') : showDropdown ? 'bg-white/30 text-white' : 'text-white/80 bg-white/10 active:text-white active:bg-white/20'}`}
            >
              <BellRing size={22} />
              {unreadCount > 0 && (
                <span className={`absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-danger text-white text-xs font-bold rounded-full border-2 flex items-center justify-center ${isServer ? 'border-white' : 'border-slate-900'}`}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown Panel */}
            {showDropdown && (
              <div
                className="
    fixed left-3 right-3 top-[4.25rem]
    sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96
    bg-white rounded-2xl shadow-2xl border border-slate-200
    overflow-hidden z-50 flex flex-col max-h-[80vh]
  "
              >
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center shrink-0">
                  <h3 className="text-lg font-bold text-slate-800">Notifications</h3>

                  {notifications.length > 0 && (
                    <button
                      onClick={clearAll}
                      className="h-[var(--tap)] rounded-xl border border-slate-300 bg-white px-4 text-base font-semibold text-slate-700 active:bg-slate-100 transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="touch-scroll flex-1">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 flex flex-col items-center">
                      <BellRing size={32} className="mb-2 opacity-20" />
                      <p className="text-base">No new notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {notifications.map(notif => (
                        <div
                          key={notif.id}
                          className={`p-4 transition-colors ${notif.unread
                            ? 'bg-primary/5'
                            : 'bg-white hover:bg-slate-50'
                            }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-base font-bold text-slate-800">
                              {notif.title}
                            </h4>

                            <span className="text-sm text-slate-400 shrink-0 ml-2">
                              {formatDistanceToNow(notif.time, { addSuffix: true })}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-slate-600 mb-2">
                            {notif.desc}
                          </p>

                          {notif.items && notif.items.length > 0 && (
                            <div className="bg-slate-100 rounded p-2 space-y-1">
                              {notif.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-sm">
                                  <span className="text-slate-700 truncate pr-2">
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
                </div>
              </div>
            )}
          </div>

          {isServer ? (
            <div className="flex items-center gap-3 py-1 pl-1 pr-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-sm font-extrabold text-white shadow-md shadow-orange-500/30">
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
              <p className="text-base font-semibold text-white">{user?.fullName}</p>
              <p className="text-sm font-medium text-white/80 capitalize">{user?.roleName}</p>
            </div>
            <div className='sm:hidden flex flex-col  '>
              <h5 className="text-sm capitalize font-semibold text-white">{user?.fullName}</h5>
              <span className="text-xs capitalize font-medium text-white/80">{user?.roleName}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Log out"
              className="flex h-[var(--tap)] items-center gap-2 rounded-xl bg-white/10 px-3.5 text-base font-semibold text-white transition-colors cursor-pointer active:bg-white/25"
            >
              <LogOut size={20} /> <span className="hidden md:inline">Log out</span>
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
    </div>
  );
}