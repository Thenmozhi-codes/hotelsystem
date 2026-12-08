import { useState, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { LogOut, Wifi, WifiOff, BellRing, ChefHat, Computer, X, CheckCircle2, CalendarDays, Clock, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import bellAudio from '../assets/audio/bell.wav';
import { useNow } from '../shared/hooks/useNow';
import { useServerStore } from '../features/server/store';
import ServerDock from '../features/server/components/ServerDock';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'U';

/** Date + clock chips shown in the server header. */
function DateTimeChips() {
  const now = new Date(useNow(15_000));
  const chip = 'flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm';
  return (
    <div className="hidden items-center gap-3 lg:flex">
      <span className={chip}><CalendarDays size={16} className="text-slate-500" />{now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
      <span className={chip}><Clock size={16} className="text-slate-500" />{now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
    </div>
  );
}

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
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const playBell = () => {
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
      {/* Top Navbar */}
      <header className={`flex items-center justify-between px-4 lg:px-6 shrink-0 z-20 ${isServer ? 'h-20 bg-white text-slate-900 border-b border-slate-200' : 'h-16 bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg border-b border-white/5'}`}>
        {isServer ? (
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-11 w-1 shrink-0 rounded-full bg-orange-600" />
            <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold leading-tight text-slate-900 sm:text-[28px]">
              {serverView === 'tables' ? 'Table Management' : 'Take Order'}
            </h1>
            <p className="hidden truncate text-xs font-medium text-slate-500 sm:block">
              {serverView === 'tables'
                ? 'Monitor table status, assign orders and manage dine-in seamlessly.'
                : 'Add items to the cart and send them to the kitchen.'}
            </p>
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
          
          <div className="hidden sm:flex items-center gap-2 text-sm font-medium bg-white/15 px-3 py-1.5 rounded-full">
            {isConnected ? (
              <><Wifi size={16} className="text-success" /> <span className="text-orange-50">Online</span></>
            ) : (
              <><WifiOff size={16} className="text-danger" /> <span className="text-danger animate-pulse">Offline</span></>
            )}
          </div>
        </div>
        )}

        <div className="flex items-center gap-3 sm:gap-4">
          {isServer && <DateTimeChips />}
          {/* Notification Center */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => {
                setShowDropdown(!showDropdown);
                if (!showDropdown) markAllRead();
              }}
              className={`relative p-2 transition-colors rounded-full ${isServer ? (showDropdown ? 'bg-orange-100 text-orange-600' : 'border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:text-orange-600') : showDropdown ? 'bg-white/30 text-white' : 'text-orange-50 bg-white/15 hover:text-white hover:bg-white/25'}`}
            >
              <BellRing size={20} />
              {unreadCount > 0 && (
                <span className={`absolute top-0 right-0 w-4 h-4 bg-danger text-white text-[10px] font-bold rounded-full border-2 flex items-center justify-center ${isServer ? 'border-white' : 'border-orange-700'}`}>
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
                  <h3 className="font-bold text-slate-800">Notifications</h3>

                  {notifications.length > 0 && (
                    <button
                      onClick={clearAll}
                      className="text-xs font-semibold text-slate-500 hover:text-danger transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 flex flex-col items-center">
                      <BellRing size={32} className="mb-2 opacity-20" />
                      <p className="text-sm">No new notifications</p>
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
                            <h4 className="text-sm font-bold text-slate-800">
                              {notif.title}
                            </h4>

                            <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                              {formatDistanceToNow(notif.time, { addSuffix: true })}
                            </span>
                          </div>

                          <p className="text-xs font-semibold text-slate-600 mb-2">
                            {notif.desc}
                          </p>

                          {notif.items && notif.items.length > 0 && (
                            <div className="bg-slate-100 rounded p-2 space-y-1">
                              {notif.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs">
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
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu((v) => !v)}
                className="flex cursor-pointer items-center gap-3 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-sm font-extrabold text-white shadow-md shadow-orange-500/30">
                  {initials(user?.fullName)}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-sm font-bold leading-tight text-slate-900">{user?.fullName}</span>
                  <span className="block text-xs capitalize text-slate-500">{user?.roleName}</span>
                </span>
                <ChevronDown size={16} className="hidden text-slate-500 sm:block" />
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <button onClick={logout} className="flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
          <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.fullName}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.roleName}</p>
            </div>
            <div className='sm:hidden flex flex-col  '>
              <h5 className="text-xs capitalize font-semibold text-white">{user?.fullName}</h5>
              <span className="text-[10px] capitalize text-slate-400 ">{user?.roleName}</span>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-orange-50 hover:text-white hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
          )}
        </div>
      </header>

      {/* Main Content Area (Scrollable) */}
      <main className="flex-1 overflow-auto bg-slate-100 relative">
        <Outlet />
      </main>

      {isServer && <ServerDock />}
    </div>
  );
}
