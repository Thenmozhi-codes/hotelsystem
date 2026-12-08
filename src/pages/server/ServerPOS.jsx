import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { getImageUrl } from '../../utils/imageUrl';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  UtensilsCrossed, Plus, Search, Tag, ShoppingBag, Send, ArrowLeft, Receipt, X, Trash2,
  Lock, Unlock, Package, Store, DollarSign, AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import bellAudio from '../../assets/audio/bell.wav';

// ─── Order Stats Timer ──────────────────────────────────────────────────────
const OrderStats = ({ existingOrder }) => {
  const [elapsed, setElapsed] = useState('');

  useEffect(() => {
    if (!existingOrder?.created_at) return;
    const updateTime = () => {
      const start = new Date(existingOrder.created_at).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setElapsed(`${hours > 0 ? hours + 'h ' : ''}${mins}m`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, [existingOrder?.created_at]);

  if (!existingOrder) return null;

  const totalItems = existingOrder.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const pendingItems = existingOrder.items?.filter(i => ['ordered', 'preparing'].includes(i.status))
    .reduce((sum, item) => sum + item.quantity, 0) || 0;
  const orderTime = new Date(existingOrder.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full flex-1 justify-between items-center text-xs gap-2 mt-3 space-x-1">
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Taken At:</span>{' '}
        <span className="text-blue-400 font-semibold">{orderTime}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Elapsed:</span>{' '}
        <span className="text-amber-400 font-semibold">{elapsed}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Total Items:</span>{' '}
        <span className="text-white font-semibold">{totalItems}</span>
      </span>
      <span className="whitespace-nowrap bg-slate-800 p-1 py-2 rounded-xl">
        <span className="text-slate-400">Pending:</span>{' '}
        <span className="text-rose-400 font-semibold">{pendingItems}</span>
      </span>
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────
export default function ServerPOS() {
  // Views: 'tables' | 'order'
  const [currentView, setCurrentView] = useState('tables');

  // Mode: 'dinein' | 'takeaway'
  const [mode, setMode] = useState('dinein');

  // Data
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);

  // State
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOrders, setActiveOrders] = useState([]);

  // Order Cart State
  const [cart, setCart] = useState([]);
  const [existingOrder, setExistingOrder] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);


  // Active Billing Edit State
  const [editingPrice, setEditingPrice] = useState(null); // { itemId, currentPrice }
  const [newPrice, setNewPrice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null); // order item id

  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    fetchInitialData();
  }, []);

  // ── WebSocket listeners ──────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const handleTableUpdate = () => {
      fetchTables();
      fetchActiveOrders();
    };

    const handleKotStatus = (data) => {
      try {
        const audio = new Audio(bellAudio);
        audio.play().catch(e => console.log('Audio block', e));
      } catch (e) { }
      toast.success(`KOT is ${data.status.toUpperCase()}`, {
        description: `Table ${data.kot?.table_no || 'Takeaway'} order is ${data.status}`,
        duration: 5000,
      });
      if (currentView === 'order' && selectedTable) {
        api.get(`/orders/${selectedTable.current_order_id}`).then(res => {
          setExistingOrder(res.data.data);
        }).catch(() => {});
      }
    };

    const handleKotItemStatus = () => {
      if (currentView === 'order' && selectedTable?.current_order_id) {
        api.get(`/orders/${selectedTable.current_order_id}`).then(res => {
          setExistingOrder(res.data.data);
        }).catch(() => {});
      }
    };

    const handleTableLocked = (data) => {
      setTables(prev => prev.map(t =>
        t.id === data.tableId
          ? { ...t, is_locked: true, lock_holder_id: data.lockedBy.id, locked_by_name: data.lockedBy.fullName }
          : t
      ));
    };

    const handleTableUnlocked = (data) => {
      setTables(prev => prev.map(t =>
        t.id === data.tableId
          ? { ...t, is_locked: false, lock_holder_id: null, locked_by_name: null }
          : t
      ));
    };

    const handleStockout = (data) => {
      setMenuItems(prev => prev.map(item =>
        item.id === data.menuItemId ? { ...item, is_available: data.isAvailable } : item
      ));
      toast.info(data.isAvailable ? `${data.itemName} is back in stock` : `${data.itemName} is now out of stock`);
    };

    socket.on('table:opened', handleTableUpdate);
    socket.on('table:closed', handleTableUpdate);
    socket.on('order:items_added', handleTableUpdate);
    socket.on('kot:status_changed', handleKotStatus);
    socket.on('kot:item_status_changed', handleKotItemStatus);
    socket.on('table:locked', handleTableLocked);
    socket.on('table:unlocked', handleTableUnlocked);
    socket.on('menu:stockout', handleStockout);

    return () => {
      socket.off('table:opened');
      socket.off('table:closed');
      socket.off('order:items_added');
      socket.off('kot:status_changed');
      socket.off('kot:item_status_changed');
      socket.off('table:locked');
      socket.off('table:unlocked');
      socket.off('menu:stockout');
    };
  }, [socket, currentView, selectedTable]);

  // ── Data Fetching ────────────────────────────────────────────────────────
  const sortTables = (data) =>
    [...data].sort((a, b) => a.table_no.localeCompare(b.table_no, undefined, { numeric: true, sensitivity: 'base' }));

  const fetchInitialData = async () => {
    try {
      const [tablesRes, menuRes, catRes, ordersRes] = await Promise.all([
        api.get('/tables'),
        api.get('/menu-items/active'),
        api.get('/categories/active'),
        api.get('/orders/active')
      ]);
      setTables(sortTables(tablesRes.data.data));
      setMenuItems(menuRes.data.data);
      setCategories([{ id: 'all', name: 'All Items' }, ...catRes.data.data]);
      setActiveOrders(ordersRes.data.data);
    } catch (error) {
      console.error('Error fetching POS data', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(sortTables(res.data.data));
    } catch (error) {
      console.error('Error fetching tables', error);
    }
  };

  const fetchActiveOrders = async () => {
    try {
      const res = await api.get('/orders/active');
      setActiveOrders(res.data.data);
    } catch (error) {
      console.error('Error fetching active orders', error);
    }
  };

  // ── Table Locking ────────────────────────────────────────────────────────
  const lockTable = useCallback((tableId) => {
    return new Promise(resolve => {
      if (!socket) return resolve(false);
      socket.emit('lock:table', tableId, (response) => {
        if (!response.success) {
          toast.error(response.error || 'Failed to lock table');
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });
  }, [socket]);

  const unlockTable = useCallback((tableId) => {
    if (!socket) return;
    socket.emit('unlock:table', tableId, (response) => {
      if (!response.success) console.error('Failed to unlock table', response.error);
    });
  }, [socket]);

  // Auto-unlock table on component unmount
  useEffect(() => {
    return () => {
      if (selectedTable && socket) {
        socket.emit('unlock:table', selectedTable.id);
      }
    };
  }, [selectedTable, socket]);

  // ── Table Click ──────────────────────────────────────────────────────────
  const handleTableClick = async (table) => {
    if (table.is_locked && table.lock_holder_id !== user?.id) {
      toast.error(`Table is locked by ${table.locked_by_name}`);
      return;
    }

    const locked = await lockTable(table.id);
    if (!locked) return; // Exit if concurrent lock failed

    setSelectedTable(table);
    setCart([]);

    if (table.current_order_id) {
      try {
        const res = await api.get(`/orders/${table.current_order_id}`);
        setExistingOrder(res.data.data);
      } catch (error) {
        console.error('Error fetching order details', error);
      }
    } else {
      setExistingOrder(null);
    }

    setCurrentView('order');
  };

  const handleBackToTables = () => {
    if (selectedTable) unlockTable(selectedTable.id);
    setCurrentView('tables');
    setSelectedTable(null);
    setCart([]);
    setExistingOrder(null);
    setEditingPrice(null);
    setNewPrice('');
    setConfirmDelete(null);
    fetchTables();
  };

  // ── Takeaway: go directly to order view ─────────────────────────────────
  const handleStartTakeaway = () => {
    setSelectedTable(null);
    setExistingOrder(null);
    setCart([]);
    setCurrentView('order');
  };


  // ── Cart Operations ──────────────────────────────────────────────────────
  const addToCart = (item) => {
    const priceField = mode === 'takeaway' ? 'takeaway_price' : 'dine_in_price';
    setCart(prev => {
      const existing = prev.find(i => i.menu_item_id === item.id);
      if (existing) return prev.map(i => i.menu_item_id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, {
        menu_item_id: item.id,
        item_name: item.item_name,
        price: parseFloat(item[priceField] || item.dine_in_price),
        quantity: 1,
        special_instructions: ''
      }];
    });
  };

  const updateCartQuantity = (itemId, delta) => {
    setCart(prev => prev.map(i => {
      if (i.menu_item_id === itemId) return { ...i, quantity: i.quantity + delta };
      return i;
    }).filter(i => i.quantity > 0));
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(i => i.menu_item_id !== itemId));
  };

  const updateInstructions = (itemId, instructions) => {
    setCart(prev => prev.map(i =>
      i.menu_item_id === itemId ? { ...i, special_instructions: instructions } : i
    ));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

  // ── Active Order Item: Delete ────────────────────────────────────────────
  const deleteOrderItem = async (orderItemId) => {
    if (!existingOrder) return;
    try {
      await api.delete(`/orders/${existingOrder.id}/items/${orderItemId}`);
      const res = await api.get(`/orders/${existingOrder.id}`);
      setExistingOrder(res.data.data);
      setConfirmDelete(null);
      toast.success('Item removed from order');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting item');
    }
  };

  // ── Active Order Item: Price Edit ────────────────────────────────────────
  const confirmPriceEdit = async () => {
    if (!editingPrice || !newPrice || !existingOrder) return;
    try {
      await api.patch(`/orders/${existingOrder.id}/items/${editingPrice.itemId}/price`, {
        new_price: parseFloat(newPrice)
      });
      const res = await api.get(`/orders/${existingOrder.id}`);
      setExistingOrder(res.data.data);
      setEditingPrice(null);
      setNewPrice('');
      toast.success('Price updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating price');
    }
  };

  // ── Place Order ──────────────────────────────────────────────────────────
  const placeOrder = async () => {
    if (cart.length === 0 || isPlacingOrder) return;
    setIsPlacingOrder(true);
    try {
      let orderId = existingOrder?.id;

      if (!orderId) {
        const orderData = {
          order_type: mode === 'takeaway' ? 'takeaway' : 'dine_in',
          table_id: mode === 'takeaway' ? null : selectedTable?.id,
          items: cart
        };
        const res = await api.post('/orders', orderData);
        orderId = res.data.data.id;
      } else {
        await api.post(`/orders/${orderId}/items`, { items: cart });
      }

      const updatedOrderRes = await api.get(`/orders/${orderId}`);
      const updatedOrder = updatedOrderRes.data.data;
      const unassignedItems = updatedOrder.items.filter(i => i.kot_id === null && i.status !== 'cancelled');
      const itemIdsToKot = unassignedItems.map(i => i.id);

      if (itemIdsToKot.length > 0) {
        await api.post('/kots', { order_id: orderId, order_item_ids: itemIdsToKot });
        toast.success('Order Placed and KOT Sent to Kitchen!');
      }

      handleBackToTables();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error placing order');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="p-8 text-center flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );

  // ── Filtered Menu ────────────────────────────────────────────────────────
  const filteredMenu = menuItems.filter(item => {
    const matchesCat = activeCategory === 'all' || item.category_id === activeCategory;
    const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.item_code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });


  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="h-full flex overflow-hidden">

      {/* ══════════════ TABLES VIEW ══════════════ */}
      {currentView === 'tables' && (
        <div className="flex-1 flex flex-col bg-slate-100 overflow-hidden">

          {/* ── Mode toggle bar ── */}
          <div className="bg-white border-b border-slate-200 p-2 shrink-0">
            <div className="flex items-center gap-2 max-w-md mx-auto">
              <button
                onClick={() => setMode('dinein')}
                className={`flex-1 h-11 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border
        ${mode === 'dinein'
                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50 hover:text-primary'
                  }`}
              >
                <Store size={16} />
                <span>DINE-IN</span>
              </button>

              <button
                onClick={() => setMode('takeaway')}
                className={`flex-1 h-11 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all border
        ${mode === 'takeaway'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400 hover:text-emerald-600'
                  }`}
              >
                <Package size={16} />
                <span>TAKEAWAY</span>
              </button>
            </div>
          </div>

          {/* ── Dine-In: Table Grid ── */}
          {mode === 'dinein' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Legend */}
              <div className="px-6 pt-4 pb-2 flex items-center gap-4 text-sm shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-white border border-slate-300"></span> Available
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-primary/20 border-2 border-primary"></span> Occupied
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock size={14} className="text-red-500" /> Locked
                </div>
              </div>

              {/* Table cards */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                  {tables.map(table => {
                    const isLockedByOther = table.is_locked && table.lock_holder_id !== user?.id;
                    const isLockedBySelf = table.is_locked && table.lock_holder_id === user?.id;
                    const isOccupied = table.status === 'occupied';

                    return (
                      <button
                        key={table.id}
                        disabled={!table.is_active || isLockedByOther}
                        onClick={() => handleTableClick(table)}
                        className={`
                          relative p-5 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all border-2
                          ${!table.is_active ? 'opacity-50 cursor-not-allowed bg-slate-200 border-slate-300 text-slate-400' : ''}
                          ${isLockedByOther ? 'opacity-60 cursor-not-allowed' : ''}
                          ${isOccupied
                            ? 'bg-primary/5 border-primary shadow-md hover:shadow-lg hover:bg-primary/10 active:scale-95'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-primary hover:text-primary shadow-sm active:scale-95'}
                        `}
                      >
                        {/* Lock Badge */}
                        {isLockedByOther && (
                          <div className="absolute top-2 left-2 flex items-center gap-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md z-10">
                            <Lock size={10} /> {table.locked_by_name?.split(' ')[0]}
                          </div>
                        )}
                        {isLockedBySelf && (
                          <div className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md z-10">
                            <Unlock size={10} /> You
                          </div>
                        )}

                        {/* Icon */}
                        <div className={`p-3 rounded-full ${isOccupied ? 'bg-primary/15' : 'bg-slate-100'}`}>
                          <UtensilsCrossed size={26} className={isOccupied ? 'text-primary' : 'text-slate-400'} />
                        </div>

                        <div className="text-center">
                          <h3 className={`font-bold text-lg ${isOccupied ? 'text-primary' : 'text-slate-800'}`}>
                            {table.table_no}
                          </h3>
                          <p className="text-xs text-slate-500">{table.capacity} Pax</p>
                        </div>

                        {/* Occupied pulse indicator */}
                        {isOccupied && (
                          <div className="absolute top-3 right-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse block"></span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Takeaway: List Active & New ── */}
          {mode === 'takeaway' && (() => {
            const takeawayOrders = activeOrders.filter(o => o.order_type === 'takeaway');
            
            return (
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-slate-800">Takeaway Orders</h2>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                  <button
                    onClick={handleStartTakeaway}
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white p-5 rounded-2xl font-bold text-base flex flex-col items-center justify-center gap-3 shadow-lg shadow-emerald-600/30 hover:shadow-xl active:scale-95 transition-all h-36"
                  >
                    <Package size={28} />
                    New Takeaway
                  </button>

                  {takeawayOrders.map(order => (
                    <button
                      key={order.id}
                      onClick={async () => {
                        setSelectedTable(null);
                        setCart([]);
                        try {
                          const res = await api.get(`/orders/${order.id}`);
                          setExistingOrder(res.data.data);
                        } catch (error) {
                          console.error('Error fetching order', error);
                        }
                        setCurrentView('order');
                      }}
                      className="relative p-5 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all border-2 bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-600 shadow-sm active:scale-95 h-36"
                    >
                      <div className="p-3 rounded-full bg-emerald-50 mb-1 text-emerald-500">
                        <ShoppingBag size={22} />
                      </div>
                      <h3 className="font-bold text-sm text-center line-clamp-1">
                        #{order.order_number}
                      </h3>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                        {order.status}
                      </p>
                      
                      <div className="absolute top-2 right-2 bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                        {order.items?.length || 0} items
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ══════════════ ORDER VIEW ══════════════ */}
      {currentView === 'order' && (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">

          {/* ── MENU SECTION (left) ── */}
          <div className="flex-1 flex flex-col bg-slate-50 min-h-0 overflow-hidden">
            {/* Top bar */}
            <div className="p-3 md:p-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0 gap-2">
              <button
                onClick={handleBackToTables}
                className="flex items-center justify-center gap-1.5 text-slate-600 hover:text-primary bg-slate-100 px-3 py-2 rounded-xl transition-colors font-medium shrink-0"
              >
                <ArrowLeft size={20} /> <span className="hidden sm:inline">Back</span>
              </button>
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="search"
                  placeholder="Search menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
                />
              </div>
              {/* Mode badge */}
              {mode === 'dinein' && selectedTable && (
                <span className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm shrink-0">
                  Table {selectedTable.table_no}
                </span>
              )}
              {mode === 'takeaway' && (
                <span className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-sm shrink-0 flex items-center gap-1">
                  <Package size={14} /> Takeaway
                </span>
              )}
            </div>

            {/* Categories */}
            <div className="flex overflow-x-auto p-3 gap-2 bg-white border-b border-slate-200 shrink-0 scrollbar-thin">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`
                    whitespace-nowrap px-4 py-1.5 rounded-full font-medium transition-colors text-sm flex items-center gap-1.5
                    ${activeCategory === cat.id ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
                  `}
                >
                  {cat.id === 'all' && <Tag size={14} />}
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Menu items grid */}
            <div className="flex-1 overflow-y-auto p-3 md:p-5 pb-24 lg:pb-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredMenu.map(item => (
                  <button
                    key={item.id}
                    onClick={() => addToCart(item)}
                    disabled={!item.is_available}
                    className={`
                      relative flex flex-col bg-white rounded-2xl border shadow-sm overflow-hidden text-left transition-all active:scale-95
                      ${cart.some(i => i.menu_item_id === item.id) ? 'border-primary ring-1 ring-primary' : 'border-slate-200'}
                      ${!item.is_available ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary hover:shadow-md'}
                    `}
                  >
                    <div className="h-28 md:h-32 bg-slate-100 w-full relative">
                      {item.image ? (
                        <img src={getImageUrl(item.image)} alt={item.item_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UtensilsCrossed size={28} />
                        </div>
                      )}
                      {!item.is_available && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[1px]">
                          <span className="bg-danger text-white px-2 py-0.5 rounded-full text-[10px] font-bold">Out of Stock</span>
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        {item.food_type === 'veg' && <div className="w-3 h-3 border border-green-600 bg-white rounded-sm flex items-center justify-center"><div className="w-1.5 h-1.5 bg-green-600 rounded-full"></div></div>}
                        {item.food_type === 'non_veg' && <div className="w-3 h-3 border border-red-600 bg-white rounded-sm flex items-center justify-center"><div className="w-1.5 h-1.5 bg-red-600 rounded-full"></div></div>}
                      </div>
                    </div>
                    <div className="p-2 md:p-3">
                      <p className="text-[10px] text-slate-400 font-mono">{item.item_code}</p>
                      <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{item.item_name}</h4>
                      <p className="text-primary font-bold mt-1 text-sm">
                        ₹{parseFloat(mode === 'takeaway' ? (item.takeaway_price || item.dine_in_price) : item.dine_in_price).toFixed(2)}
                      </p>
                    </div>
                    {cart.find(i => i.menu_item_id === item.id) && (
                      <div className="absolute bottom-2 right-2 bg-primary text-white px-2 py-1 rounded-full text-[10px] font-bold shadow-sm">
                        {cart.find(i => i.menu_item_id === item.id)?.quantity} added
                      </div>
                    )}
                  </button>
                ))}
              </div>
              {filteredMenu.length === 0 && (
                <div className="text-center py-12 text-slate-400">No items found.</div>
              )}
            </div>
          </div>

          {/* ── CART PANEL ── */}

          {/* Mobile overlay */}
          {isCartOpen && (
            <div className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30" onClick={() => setIsCartOpen(false)} />
          )}

          {/* Mobile cart toggle button */}
          <div className={`lg:hidden fixed bottom-24 left-4 right-4 z-30 transition-all ${isCartOpen ? 'opacity-0 translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0'}`}>
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-slate-900 text-white rounded-2xl p-4 shadow-xl flex justify-between items-center"
            >
              <div className="flex items-center gap-3 font-bold">
                <ShoppingBag size={24} className="text-primary shrink-0" />
                <div className="flex flex-col items-start text-left leading-tight">
                  <span className="text-sm">{cart.length} {existingOrder ? 'New Items' : 'Items'}</span>
                  {existingOrder && existingOrder.items?.length > 0 && (
                    <span className="text-xs text-slate-400 font-medium mt-0.5">
                      + {existingOrder.items.reduce((sum, item) => sum + item.quantity, 0)} Ordered
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end text-right leading-tight">
                <span className="font-bold text-primary text-sm">₹{cartTotal.toFixed(2)}</span>
              </div>
            </button>
          </div>

          {/* Cart sheet */}
          <div className={`
            fixed inset-x-0 bottom-0 h-[85vh] bg-white flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.15)] z-40 transition-transform duration-300 ease-in-out rounded-t-3xl
            lg:relative lg:inset-auto lg:h-full lg:w-[420px] lg:rounded-none lg:translate-y-0 lg:shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] lg:z-10 shrink-0
            ${isCartOpen ? 'translate-y-0' : 'translate-y-full'}
          `}>
            {/* Drag handle (mobile) */}
            <div className="lg:hidden w-full flex justify-center py-3 cursor-grab" onClick={() => setIsCartOpen(false)}>
              <div className="w-12 h-1.5 bg-slate-300 rounded-full"></div>
            </div>

            {/* Header */}
            <div className="p-4 bg-slate-900 text-white shrink-0">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold flex items-center gap-2 whitespace-nowrap">
                      <ShoppingBag size={20} className="text-primary shrink-0" /> Order
                    </h2>
                    {mode === 'dinein' && selectedTable && (
                      <span className="bg-slate-800 px-3 py-1 rounded-lg font-bold text-primary text-sm whitespace-nowrap">
                        Table {selectedTable.table_no}
                      </span>
                    )}
                    {mode === 'takeaway' && (
                      <span className="bg-emerald-800/50 px-3 py-1 rounded-lg font-bold text-emerald-300 text-sm whitespace-nowrap flex items-center gap-1">
                        <Package size={12} /> Takeaway
                      </span>
                    )}
                  </div>
                  {existingOrder && (
                    <p className="text-xs text-slate-400 mt-1 truncate">Appending to #{existingOrder.order_number}</p>
                  )}
                  <OrderStats existingOrder={existingOrder} />
                </div>
                <button onClick={() => setIsCartOpen(false)} className="lg:hidden shrink-0 bg-red-800 p-2 rounded-full text-slate-300 hover:text-white hover:bg-slate-700 transition-colors mt-1">
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto bg-slate-50 p-4 space-y-4">

              {/* ── Existing order items (Kitchen Items) with delete + price edit ── */}
              {existingOrder?.items?.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Kitchen Items</h3>
                  <div className="space-y-2">
                    {existingOrder.items.map(item => (
                      <div key={item.id} className={`flex flex-col text-sm border-b border-slate-100 pb-2 last:border-0 ${item.status === 'cancelled' ? 'opacity-40' : ''}`}>
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex gap-2 flex-1 min-w-0">
                            <span className="font-bold shrink-0">{item.quantity}x</span>
                            <span className={`${item.status === 'cancelled' ? 'line-through text-danger' : 'text-slate-700'} truncate`}>
                              {item.item_name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Price — clickable to edit */}
                            <button
                              disabled={item.status === 'cancelled'}
                              onClick={() => {
                                setEditingPrice({ itemId: item.id, currentPrice: parseFloat(item.unit_price) });
                                setNewPrice(item.unit_price?.toString());
                              }}
                              className="text-slate-600 hover:text-primary font-semibold transition-colors disabled:pointer-events-none text-xs"
                              title="Click to override price"
                            >
                              ₹{parseFloat(item.total_price).toFixed(2)}
                            </button>
                            {/* Delete button */}
                            {item.status !== 'cancelled' && (
                              <button
                                onClick={() => setConfirmDelete(item.id)}
                                className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                title="Delete item"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-1 ml-7 flex flex-col items-start gap-1">
                          {item.special_instructions && (
                            <span className="text-[11px] text-danger/80 italic">* {item.special_instructions}</span>
                          )}
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${item.status === 'preparing' ? 'bg-amber-100 text-amber-700' :
                            item.status === 'ready' ? 'bg-green-100 text-green-700 animate-pulse' :
                              item.status === 'ordered' ? 'bg-slate-100 text-slate-500' :
                                'bg-blue-100 text-blue-700'
                            }`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── New cart items ── */}
              {cart.length > 0 && (
                <div>
                  {existingOrder?.items?.length > 0 && (
                    <h3 className="text-xs font-bold text-primary uppercase mb-3 tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span> New Items
                    </h3>
                  )}
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.menu_item_id} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 line-clamp-1">{item.item_name}</h4>
                            <p className="text-xs text-primary font-semibold">₹{item.price.toFixed(2)} each</p>
                          </div>
                          <span className="font-bold text-slate-700 ml-2">₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                            <button onClick={() => updateCartQuantity(item.menu_item_id, -1)} className="w-8 h-8 rounded-md bg-white text-slate-600 font-bold shadow-sm hover:text-danger active:bg-red-50">-</button>
                            <span className="w-8 text-center font-bold text-slate-800">{item.quantity}</span>
                            <button onClick={() => updateCartQuantity(item.menu_item_id, 1)} className="w-8 h-8 rounded-md bg-white text-slate-600 font-bold shadow-sm hover:text-success active:bg-green-50">+</button>
                          </div>
                          <button onClick={() => removeFromCart(item.menu_item_id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </div>
                        <div className="mt-2">
                          <input
                            type="text"
                            placeholder="Add note (e.g. extra spicy)..."
                            value={item.special_instructions}
                            onChange={(e) => updateInstructions(item.menu_item_id, e.target.value)}
                            className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary placeholder:text-slate-400"
                          />
                          <div className="flex flex-wrap gap-1 mt-2">
                            {['Extra Spicy', 'Less Spicy', 'No Onion', 'No Garlic', 'Extra Gravy', 'Dry'].map(chip => (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => {
                                  const current = item.special_instructions;
                                  const already = current.includes(chip);
                                  const updated = already
                                    ? current.replace(chip, '').replace(/,\s*,/g, ',').replace(/^,\s*|,\s*$/g, '').trim()
                                    : current ? `${current}, ${chip}` : chip;
                                  updateInstructions(item.menu_item_id, updated);
                                }}
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border transition-all ${
                                  item.special_instructions.includes(chip)
                                    ? 'bg-primary/10 border-primary/40 text-primary'
                                    : 'bg-white border-slate-200 text-slate-500 hover:border-primary/40 hover:text-primary'
                                }`}
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cart.length === 0 && !existingOrder && (
                <div className="h-40 flex flex-col items-center justify-center text-slate-400">
                  <ShoppingBag size={48} className="mb-2 opacity-20" />
                  <p>Cart is empty</p>
                  <p className="text-xs mt-1">Tap items to add</p>
                </div>
              )}
            </div>

            {/* Action bar */}
            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
              {cart.length > 0 && (
                <div className="flex justify-between items-center mb-4 text-lg font-bold text-slate-800">
                  <span>New Total:</span>
                  <span className="text-primary">₹{cartTotal.toFixed(2)}</span>
                </div>
              )}
              <button
                disabled={cart.length === 0 || isPlacingOrder}
                onClick={placeOrder}
                className="w-full bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-white py-4 rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-colors shadow-lg shadow-primary/30 active:scale-[0.98]"
              >
                {isPlacingOrder ? (
                  <>
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={24} /> {existingOrder ? 'Send to Kitchen' : 'Place Order & Send KOT'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ PRICE EDIT MODAL ══════════════ */}
      {editingPrice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-amber-100 rounded-xl">
                <DollarSign size={24} className="text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Override Price</h3>
                <p className="text-xs text-slate-500">Current: ₹{editingPrice.currentPrice.toFixed(2)}</p>
              </div>
            </div>
            <input
              type="number"
              min="0"
              step="0.01"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 text-xl font-bold mb-4 focus:outline-none focus:border-primary"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setEditingPrice(null); setNewPrice(''); }}
                className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmPriceEdit}
                className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ DELETE CONFIRM MODAL ══════════════ */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="mx-auto w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle size={28} className="text-red-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">Remove Item?</h3>
            <p className="text-slate-500 text-sm mb-6">This will remove the item from the active order. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteOrderItem(confirmDelete)}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
