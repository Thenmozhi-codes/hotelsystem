import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { getImageUrl } from '../../utils/imageUrl';
import { useSocket } from '../../contexts/SocketContext';
import { Clock, CheckCircle2, ChevronRight, AlertCircle, ChefHat, Link2, Search, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import bellAudio from '../../assets/audio/bell.wav';

export default function KitchenDisplay() {
  const [kots, setKots] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Stock Management State
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuSearchQuery, setMenuSearchQuery] = useState('');

  const { socket } = useSocket();

  useEffect(() => {
    if (isMenuModalOpen && menuItems.length === 0) {
      fetchMenu();
    }
  }, [isMenuModalOpen]);

  const fetchMenu = async () => {
    setMenuLoading(true);
    try {
      const res = await api.get('/menu-items/active'); // fetch active items
      setMenuItems(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch menu items');
    } finally {
      setMenuLoading(false);
    }
  };

  const toggleStockOut = (menuItemId) => {
    if (!socket) {
      toast.error('Socket not connected.');
      return;
    }
    const item = menuItems.find(i => i.id === menuItemId);
    if (!item) return;

    socket.emit('stockout:toggle', menuItemId, (response) => {
      if (!response?.success) toast.error(response?.error || 'Failed to toggle stock-out');
    });
  };

  useEffect(() => {
    fetchKots();
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Listen for new KOTs
    socket.on('kot:generated', (data) => {
      try {
        const audio = new Audio(bellAudio);
        audio.play().catch(e => console.log('Audio block', e));
      } catch (e) {}

      toast(`New KOT #${data.kotNumber}`, {
        description: `Table: ${data.tableNo}`,
        icon: '🔔'
      });

      fetchKots();
    });

    // Listen for order cancellations to remove from queue
    socket.on('order:cancelled', () => {
      fetchKots();
    });

    // Listen for item-level status changes from other kitchen staff
    socket.on('kot:item_status_changed', (data) => {
      // Update the specific KOT in state without full refetch
      setKots(prev => prev.map(kot => {
        if (kot.id === data.kotId && data.kot) {
          return { ...data.kot, items: data.kot.items };
        }
        return kot;
      }).filter(kot => !['served'].includes(kot.status)));
    });

    // Listen for stock updates
    socket.on('menu:stockout', (data) => {
      setMenuItems(prev => prev.map(item =>
        item.id === data.menuItemId ? { ...item, is_available: data.isAvailable } : item
      ));
      toast.info(data.isAvailable ? `${data.itemName} is back in stock` : `${data.itemName} is now out of stock`);
    });

    return () => {
      socket.off('kot:generated');
      socket.off('order:cancelled');
      socket.off('kot:item_status_changed');
      socket.off('menu:stockout');
    };
  }, [socket]);

  const fetchKots = async () => {
    try {
      const res = await api.get('/kots/active');
      setKots(res.data.data);
    } catch (error) {
      console.error('Error fetching KOTs', error);
    } finally {
      setLoading(false);
    }
  };

  // KOT-level status update (legacy - mark all items at once)
  const updateKotStatus = async (id, status) => {
    try {
      await api.patch(`/kots/${id}/status`, { status });
      fetchKots();
    } catch (error) {
      toast.error('Failed to update KOT status');
    }
  };

  // Item-level status update
  const updateItemStatus = async (kotId, itemId, status) => {
    try {
      await api.patch(`/kots/${kotId}/items/${itemId}/status`, { status });
      // Optimistic update: update item status in local state
      setKots(prev => prev.map(kot => {
        if (kot.id === kotId) {
          const updatedItems = kot.items.map(item =>
            item.id === itemId ? { ...item, status } : item
          );
          // Check if all items have the same status -> auto-update KOT
          const allStatuses = updatedItems.map(i => i.status);
          const statusPriority = { pending: 0, preparing: 1, ready: 2, served: 3 };
          const minStatus = allStatuses.reduce((min, s) =>
            statusPriority[s] < statusPriority[min] ? s : min, allStatuses[0]
          );
          return { ...kot, items: updatedItems, status: minStatus };
        }
        return kot;
      }).filter(kot => kot.status !== 'served'));
    } catch (error) {
      toast.error('Failed to update item status');
    }
  };

  // Get next status for an item
  const getNextItemStatus = (currentStatus) => {
    const flow = { pending: 'preparing', preparing: 'ready', ready: 'served' };
    return flow[currentStatus] || null;
  };

  const getItemStatusConfig = (status) => {
    const configs = {
      pending: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' },
      preparing: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400 animate-pulse' },
      ready: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400' },
      served: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400' },
    };
    return configs[status] || configs.pending;
  };

  if (loading) return <div className="p-8 text-center">Loading Kitchen Display...</div>;

  // Filter menu items for modal
  const filteredMenu = menuItems.filter(item => 
    item.item_name.toLowerCase().includes(menuSearchQuery.toLowerCase()) ||
    item.item_code.toLowerCase().includes(menuSearchQuery.toLowerCase())
  );

  // Group by KOT status (determined by minimum item status)
  const pendingKots = kots.filter(k => k.status === 'pending');
  const preparingKots = kots.filter(k => k.status === 'preparing');
  const readyKots = kots.filter(k => k.status === 'ready');

  const getElapsedTime = (dateString) => {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  const getUrgencyColor = (dateString) => {
    const minutes = (new Date() - new Date(dateString)) / 60000;
    if (minutes > 20) return 'border-danger bg-danger/5 shadow-danger/20';
    if (minutes > 10) return 'border-warning bg-warning/5 shadow-warning/20';
    return 'border-slate-200 bg-white';
  };

  const KotCard = ({ kot, columnStatus }) => {
    const allItemsSameStatus = kot.items.every(i => i.status === kot.items[0]?.status);

    return (
      <div className={`p-4 rounded-xl border-2 shadow-sm flex flex-col transition-all ${getUrgencyColor(kot.created_at)}`}>
        {/* Header */}
        <div className="flex justify-between items-start mb-4 border-b border-slate-200/50 pb-3">
          <div>
            <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
              {kot.table_no ? `Table ${kot.table_no}` : 'Takeaway'}
              {kot.group_table_nos && (
                <span className="flex items-center gap-1 text-xs font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">
                  <Link2 size={10} /> {kot.group_table_nos}
                </span>
              )}
            </h3>
            <p className="text-sm font-mono text-slate-500">{kot.kot_number}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
              <Clock size={14} />
              {getElapsedTime(kot.created_at)}
            </div>
            <p className="text-xs text-slate-500 mt-1">{new Date(kot.created_at).toLocaleTimeString()}</p>
          </div>
        </div>

        {/* Items with individual status controls */}
        <div className="mb-4">
          <ul className="space-y-2">
            {kot.items.map(item => {
              const statusConfig = getItemStatusConfig(item.status);
              const nextStatus = getNextItemStatus(item.status);

              return (
                <li key={item.id} className={`flex items-start gap-2 p-2 rounded-lg border ${statusConfig.border} ${statusConfig.bg} transition-all`}>
                  {/* Item status dot */}
                  <div className="mt-1.5 shrink-0">
                    <span className={`block w-2.5 h-2.5 rounded-full ${statusConfig.dot}`}></span>
                  </div>

                  {/* Item info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm bg-white/80 text-slate-700 px-1.5 rounded">{item.quantity}×</span>
                          <p className={`font-semibold text-sm ${statusConfig.text} truncate`}>{item.item_name}</p>
                        </div>
                        {item.special_instructions && (
                          <p className="text-xs text-danger font-medium flex items-center gap-1 mt-1 ml-7">
                            <AlertCircle size={11} /> {item.special_instructions}
                          </p>
                        )}
                        {/* Status label */}
                        <span className={`inline-block text-[9px] font-bold uppercase mt-1 ml-7 px-1.5 py-0.5 rounded ${statusConfig.text} ${statusConfig.bg}`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Item action button */}
                      {nextStatus && (
                        <button
                          onClick={() => updateItemStatus(kot.id, item.id, nextStatus)}
                          className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm transition-transform active:scale-90
                            ${nextStatus === 'preparing' ? 'bg-amber-500 hover:bg-amber-600' : ''}
                            ${nextStatus === 'ready' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                            ${nextStatus === 'served' ? 'bg-blue-500 hover:bg-blue-600' : ''}
                          `}
                          title={`Mark as ${nextStatus}`}
                        >
                          {nextStatus === 'preparing' && '🔥 Start'}
                          {nextStatus === 'ready' && '✅ Done'}
                          {nextStatus === 'served' && '📤 Serve'}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer with bulk action */}
        <div className="mt-auto pt-3 border-t border-slate-200/50 flex justify-between items-center">
          <span className="text-xs font-medium text-slate-500 truncate max-w-[120px]">
            Server: {kot.waiter_name}
          </span>

          {/* Quick bulk action — mark ALL items to next status */}
          {(() => {
            // Determine bulk action based on column
            if (columnStatus === 'pending') {
              return (
                <button
                  onClick={() => updateKotStatus(kot.id, 'preparing')}
                  className="px-4 py-2 rounded-lg font-bold text-white shadow-md transition-transform active:scale-95 flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-sm"
                >
                  <ChefHat size={16} /> Start All <ChevronRight size={16} />
                </button>
              );
            }
            if (columnStatus === 'preparing' && allItemsSameStatus) {
              return (
                <button
                  onClick={() => updateKotStatus(kot.id, 'ready')}
                  className="px-4 py-2 rounded-lg font-bold text-white shadow-md transition-transform active:scale-95 flex items-center gap-2 bg-success hover:bg-green-600 text-sm"
                >
                  All Ready <ChevronRight size={16} />
                </button>
              );
            }
            if (columnStatus === 'ready') {
              return (
                <button 
                  onClick={() => updateKotStatus(kot.id, 'served')}
                  className="px-4 py-2 rounded-lg font-bold text-white shadow-md transition-transform active:scale-95 flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-sm"
                >
                  Pick Up
                </button>
              );
            }
            return null;
          })()}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 h-full flex flex-col bg-slate-100 overflow-hidden relative">
      <div className="flex justify-between items-center mb-4 shrink-0">
         <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
           <ChefHat size={24} className="text-primary" /> Kitchen Display
         </h1>
         <button onClick={() => setIsMenuModalOpen(true)} className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 font-bold hover:border-primary transition-colors active:scale-95">
           Manage Stock
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full overflow-y-auto md:overflow-hidden pb-8 md:pb-0">
        
        {/* Pending Column */}
        <div className="bg-slate-200/50 rounded-2xl p-4 flex flex-col border border-slate-300/50 min-h-[400px] md:min-h-0 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-danger"></span> New Orders
            </h2>
            <span className="bg-white text-slate-700 font-bold px-3 py-1 rounded-full shadow-sm">
              {pendingKots.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
            {pendingKots.map(kot => (
              <KotCard key={kot.id} kot={kot} columnStatus="pending" />
            ))}
            {pendingKots.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No new orders</div>
            )}
          </div>
        </div>

        {/* Preparing Column */}
        <div className="bg-slate-200/50 rounded-2xl p-4 flex flex-col border border-slate-300/50 min-h-[400px] md:min-h-0 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse"></span> Preparing
            </h2>
            <span className="bg-white text-slate-700 font-bold px-3 py-1 rounded-full shadow-sm">
              {preparingKots.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
            {preparingKots.map(kot => (
              <KotCard key={kot.id} kot={kot} columnStatus="preparing" />
            ))}
            {preparingKots.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No orders in prep</div>
            )}
          </div>
        </div>

        {/* Ready Column */}
        <div className="bg-slate-200/50 rounded-2xl p-4 flex flex-col border border-slate-300/50 min-h-[400px] md:min-h-0 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-success"></span> Ready to Serve
            </h2>
            <span className="bg-white text-slate-700 font-bold px-3 py-1 rounded-full shadow-sm">
              {readyKots.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
            {readyKots.map(kot => (
              <KotCard key={kot.id} kot={kot} columnStatus="ready" />
            ))}
            {readyKots.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No orders ready</div>
            )}
          </div>
        </div>

      </div>

      {/* Stock Management Modal */}
      {isMenuModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-2xl shrink-0">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ChefHat size={24} className="text-primary" /> Manage Stock
              </h2>
              <button onClick={() => setIsMenuModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-4 border-b border-slate-200 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Search menu items..."
                  value={menuSearchQuery}
                  onChange={(e) => setMenuSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
              {menuLoading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredMenu.map(item => (
                    <div key={item.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md">
                      <div className="h-28 sm:h-32 bg-slate-100 w-full relative shrink-0">
                        {item.image ? (
                          <img src={getImageUrl(item.image)} alt={item.item_name} className={`w-full h-full object-cover ${!item.is_available ? 'opacity-50 grayscale' : ''}`} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                             <ChefHat size={32} />
                          </div>
                        )}
                        {!item.is_available && (
                          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center backdrop-blur-[1px]">
                            <span className="bg-danger text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">Out of Stock</span>
                          </div>
                        )}
                      </div>
                      <div className="p-3 flex-1 flex flex-col">
                        <div className="flex-1">
                          <p className="text-[10px] text-slate-400 font-mono mb-0.5">{item.item_code}</p>
                          <h4 className="font-bold text-sm text-slate-800 line-clamp-2 leading-tight">{item.item_name}</h4>
                          <p className="text-xs font-semibold text-primary mt-1">₹{parseFloat(item.dine_in_price || 0).toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => toggleStockOut(item.id)}
                          className={`mt-3 w-full py-2 rounded-lg text-xs font-bold transition-all active:scale-95 border-2 ${
                            item.is_available 
                              ? 'bg-danger/10 text-danger border-danger/20 hover:bg-danger/20 hover:border-danger' 
                              : 'bg-success text-white border-success shadow-md shadow-success/20 hover:bg-green-600'
                          }`}
                        >
                          {item.is_available ? 'Mark Out of Stock' : 'Mark In Stock'}
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredMenu.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-400 font-medium">No items found</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
