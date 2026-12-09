import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { getMenuItemFallbackImage, getMenuItemImage } from '../../utils/menuItemImage';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import {
    UtensilsCrossed, ShoppingBag, Search, Tag, Send, ArrowLeft, X, Trash2,
    Receipt, Lock, Unlock, Plus, Minus, DollarSign, AlertTriangle,
    Store, Package, Eye, CreditCard, Banknote, IndianRupee, Printer,
    CheckCircle2, ChevronRight, Link2, List
} from 'lucide-react';
import { toast } from 'sonner';

export default function TakeOrders() {
    // ── Tabs ──
    const [tab, setTab] = useState('tables'); // 'tables' | 'activeOrders'

    // ── Tables Tab State ──
    const [mode, setMode] = useState('dinein'); // 'dinein' | 'takeaway'
    const [view, setView] = useState('grid'); // 'grid' | 'order' | 'billing'
    const [tables, setTables] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState([]);
    const [existingOrder, setExistingOrder] = useState(null);

    // ── Active Orders Tab State ──
    const [activeOrders, setActiveOrders] = useState([]);
    const [selectedOrderId, setSelectedOrderId] = useState(null);

    // ── Shared Billing State ──
    const [billingOrder, setBillingOrder] = useState(null);
    const [discountType, setDiscountType] = useState(null); // 'percentage' | 'fixed' | null
    const [discountValue, setDiscountValue] = useState(0);
    const [paymentMode, setPaymentMode] = useState('cash');
    const [invoiceType, setInvoiceType] = useState('non_gst'); // 'non_gst' | 'gst'
    const [editingPrice, setEditingPrice] = useState(null); // { itemId, currentPrice }
    const [newPrice, setNewPrice] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null); // item id

    // ── General ──
    const [loading, setLoading] = useState(true);
    const { socket } = useSocket();
    const { user } = useAuth();

    // ── Data Fetching ──
    const fetchInitialData = useCallback(async () => {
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
            console.error('Error fetching data', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const sortTables = (data) => [...data].sort((a, b) => a.table_no.localeCompare(b.table_no, undefined, { numeric: true }));

    const fetchTables = useCallback(async () => {
        try {
            const res = await api.get('/tables');
            setTables(sortTables(res.data.data));
        } catch (error) { }
    }, []);

    const fetchActiveOrders = useCallback(async () => {
        try {
            const res = await api.get('/orders/active');
            setActiveOrders(res.data.data);
        } catch (error) { }
    }, []);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    // ── WebSocket Listeners ──
    useEffect(() => {
        if (!socket) return;

        const handleTableUpdate = () => { fetchTables(); fetchActiveOrders(); };
        const handleStockout = (data) => {
            setMenuItems(prev => prev.map(item =>
                item.id === data.menuItemId ? { ...item, is_available: data.isAvailable } : item
            ));
            toast.info(data.isAvailable ? `${data.itemName} is back in stock` : `${data.itemName} is now out of stock`);
        };
        const handleTableLocked = (data) => {
            setTables(prev => prev.map(t => t.id === data.tableId ? { ...t, is_locked: true, lock_holder_id: data.lockedBy.id, locked_by_name: data.lockedBy.fullName } : t));
        };
        const handleTableUnlocked = (data) => {
            setTables(prev => prev.map(t => t.id === data.tableId ? { ...t, is_locked: false, lock_holder_id: null, locked_by_name: null } : t));
        };
        const handleOrderUpdate = () => { fetchActiveOrders(); };

        socket.on('table:opened', handleTableUpdate);
        socket.on('table:closed', handleTableUpdate);
        socket.on('order:created', handleOrderUpdate);
        socket.on('order:updated', handleOrderUpdate);
        socket.on('order:items_added', handleOrderUpdate);
        socket.on('kot:generated', handleOrderUpdate);
        socket.on('table:group_created', handleOrderUpdate);
        socket.on('table:group_dissolved', handleOrderUpdate);
        socket.on('menu:stockout', handleStockout);
        socket.on('table:locked', handleTableLocked);
        socket.on('table:unlocked', handleTableUnlocked);
        socket.on('kot:item_status_changed', () => fetchActiveOrders());
        socket.on('kot:status_changed', () => fetchActiveOrders());

        return () => {
            socket.off('table:opened');
            socket.off('table:closed');
            socket.off('order:created');
            socket.off('order:updated');
            socket.off('order:items_added');
            socket.off('kot:generated');
            socket.off('table:group_created');
            socket.off('table:group_dissolved');
            socket.off('menu:stockout');
            socket.off('table:locked');
            socket.off('table:unlocked');
            socket.off('kot:item_status_changed');
            socket.off('kot:status_changed');
        };
    }, [socket, fetchTables, fetchActiveOrders]);

    // ── Stock-Out Toggle (with confirmation) ──
    const toggleStockOut = (menuItemId) => {
        if (!socket) return;
        const item = menuItems.find(i => i.id === menuItemId);
        const action = item?.is_available ? 'mark as out of stock' : 'restore to stock';
        const currentStatus = item?.is_available ? 'in stock' : 'out of stock';

        toast.custom((t) => (
            <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 max-w-sm w-full">
                <p className="text-sm font-medium text-slate-800">
                    Are you sure you want to <span className="font-bold">{action}</span> "{item?.item_name}"?
                </p>
                <p className="text-xs text-slate-500 mt-1">Current status: {currentStatus}</p>
                <div className="flex gap-2 justify-end mt-4">
                    <button
                        onClick={() => {
                            toast.dismiss(t);
                            socket.emit('stockout:toggle', menuItemId, (response) => {
                                if (!response.success) toast.error(response.error || 'Failed to toggle stock-out');
                            });
                        }}
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary-hover transition-colors"
                    >
                        Yes, {action}
                    </button>
                    <button onClick={() => toast.dismiss(t)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors">
                        Cancel
                    </button>
                </div>
            </div>
        ), { duration: 10000, position: 'top-center' });
    };

    // ── Table Locking ──
    const lockTable = (tableId) => {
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
    };

    // Auto-unlock table on component unmount
    useEffect(() => {
        return () => {
            if (selectedTable && socket) {
                socket.emit('unlock:table', selectedTable.id);
            }
        };
    }, [selectedTable, socket]);

    // ── Table Click (from grid) ──
    const handleTableClick = async (table) => {
        if (table.is_locked && table.lock_holder_id !== user?.id) {
            toast.error(`Table locked by ${table.locked_by_name}`);
            return;
        }

        const locked = await lockTable(table.id);
        if (!locked) return; // Exit if concurrent lock failed

        setSelectedTable(table);
        setCart([]);
        setExistingOrder(null);

        if (table.current_order_id) {
            try {
                const res = await api.get(`/orders/${table.current_order_id}`);
                setExistingOrder(res.data.data);
            } catch (error) { }
        }
        setView('order');
    };

    // ── Back to grid ──
    const handleBack = () => {
        // Release table lock if we held it
        if (selectedTable && socket) {
            socket.emit('unlock:table', selectedTable.id, () => {});
        }
        setView('grid');
        setSelectedTable(null);
        setCart([]);
        setExistingOrder(null);
        setBillingOrder(null);
        setSelectedOrderId(null);
        fetchTables();
        fetchActiveOrders();
    };

    // ── Cart Operations ──
    const addToCart = (item) => {
        const priceField = mode === 'takeaway' ? 'takeaway_price' : 'dine_in_price';
        setCart(prev => {
            const existing = prev.find(i => i.menu_item_id === item.id);
            if (existing) return prev.map(i => i.menu_item_id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            return [...prev, {
                menu_item_id: item.id,
                item_name: item.item_name,
                price: parseFloat(item[priceField] || item.price),
                quantity: 1,
                special_instructions: ''
            }];
        });
    };

    const updateCartQty = (id, delta) => {
        setCart(prev => prev.map(i => i.menu_item_id === id ? { ...i, quantity: i.quantity + delta } : i).filter(i => i.quantity > 0));
    };

    const updateCartNote = (id, note) => {
        setCart(prev => prev.map(i => i.menu_item_id === id ? { ...i, special_instructions: note } : i));
    };

    const removeFromCart = (id) => setCart(prev => prev.filter(i => i.menu_item_id !== id));
    const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

    // ── Place Order ──
    const placeOrder = async () => {
        if (cart.length === 0) return;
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
            if (unassignedItems.length > 0) {
                await api.post('/kots', { order_id: orderId, order_item_ids: unassignedItems.map(i => i.id) });
                toast.success('Order Placed & KOT Sent to Kitchen!');
            }
            handleBack();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error placing order');
        }
    };

    // ── Open Billing ──
    const openBilling = async (orderId, table = null) => {
        try {
            const res = await api.get(`/orders/${orderId}`);
            const order = res.data.data;
            setBillingOrder(order);
            setSelectedTable(table);
            setDiscountType(order.discount_type || null);
            setDiscountValue(parseFloat(order.discount_value) || 0);
            setInvoiceType(order.invoice_type || 'non_gst');
            setView('billing');
            setSelectedOrderId(null); // clear active orders selection
        } catch (error) {
            toast.error('Error loading order');
        }
    };

    // ── Billing Actions ──
    const deleteOrderItem = async (orderItemId) => {
        try {
            await api.delete(`/orders/${billingOrder.id}/items/${orderItemId}`);
            const res = await api.get(`/orders/${billingOrder.id}`);
            setBillingOrder(res.data.data);
            setConfirmDelete(null);
            toast.success('Item removed from order');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deleting item');
        }
    };

    const confirmPriceEdit = async () => {
        if (!editingPrice || !newPrice) return;
        try {
            await api.patch(`/orders/${billingOrder.id}/items/${editingPrice.itemId}/price`, {
                new_price: parseFloat(newPrice)
            });
            const res = await api.get(`/orders/${billingOrder.id}`);
            setBillingOrder(res.data.data);
            setEditingPrice(null);
            setNewPrice('');
            toast.success('Price updated');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating price');
        }
    };

    const completeBilling = async () => {
        if (!billingOrder) return;

        // Check table lock if dine-in
        if (billingOrder.table_id) {
            const table = tables.find(t => t.id === billingOrder.table_id);
            if (table?.is_locked && table.lock_holder_id !== user?.id) {
                toast.error(`Table locked by ${table.locked_by_name || 'a waiter'}`);
                return;
            }
        }

        try {
            // Update discount if changed
            if (discountType && discountValue > 0) {
                await api.patch(`/orders/${billingOrder.id}/discount`, {
                    discount_type: discountType,
                    discount_value: discountValue
                });
            }

            // Generate invoice with invoice type and payment mode
            await api.post('/invoices', {
                order_id: billingOrder.id,
                payment_mode: paymentMode,
                invoice_type: invoiceType, // non_gst / gst
            });

            toast.success('Invoice generated successfully!');
            handleBack();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error completing billing');
        }
    };

    // ── Filtered Menu ──
    const filteredMenu = menuItems.filter(item => {
        const matchesCat = activeCategory === 'all' || item.category_id === activeCategory;
        const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    // ── Render: Billing Workspace (shared) ──
    const renderBillingWorkspace = () => {
        if (!billingOrder) return null;

        const orderItems = billingOrder.items || [];
        const subtotal = orderItems.filter(i => i.status !== 'cancelled')
            .reduce((s, i) => s + parseFloat(i.total_price), 0);
        const tax = orderItems.filter(i => i.status !== 'cancelled')
            .reduce((s, i) => s + parseFloat(i.tax_amount || 0), 0);
        const discAmt = discountType === 'percentage' ? (subtotal * discountValue / 100) : (discountValue || 0);
        const grandTotal = subtotal + tax - discAmt;

        const table = billingOrder.table_id ? tables.find(t => t.id === billingOrder.table_id) : null;
        const isLocked = table?.is_locked && table.lock_holder_id !== user?.id;

        return (
            <div className="h-full flex flex-col bg-slate-100 overflow-hidden">
                {/* Header */}
                <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <button onClick={handleBack} className="flex items-center gap-2 text-slate-600 hover:text-primary bg-slate-100 px-4 py-2 rounded-xl font-medium">
                            <ArrowLeft size={20} /> Back
                        </button>
                        {table && (
                            <span className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm">
                                Table {table.table_no}
                            </span>
                        )}
                    </div>
                    <div className="text-right">
                        <h2 className="font-bold text-slate-800">{billingOrder.order_number}</h2>
                        <p className="text-xs text-slate-500">{billingOrder.order_type} • {billingOrder.status}</p>
                    </div>
                </div>

                {/* Lock warning */}
                {isLocked && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 shrink-0">
                        <Lock size={20} className="text-red-500" />
                        <p className="text-sm font-bold text-red-700">
                            Table locked by {table.locked_by_name || 'a waiter'} — billing blocked
                        </p>
                    </div>
                )}

                {/* Main content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="max-w-2xl mx-auto">
                        {/* Order Items */}
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4">
                            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">Order Items</h3>
                                <span className="text-xs text-slate-500">{orderItems.length} items</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {orderItems.map(item => (
                                    <div key={item.id} className={`p-4 flex items-center gap-4 ${item.status === 'cancelled' ? 'opacity-40' : ''}`}>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-slate-800">{item.quantity}x</span>
                                                <span className={`text-sm ${item.status === 'cancelled' ? 'line-through' : 'text-slate-700'}`}>{item.item_name}</span>
                                                {item.status !== 'cancelled' && (
                                                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                                        {item.status}
                                                    </span>
                                                )}
                                            </div>
                                            {item.special_instructions && (
                                                <p className="text-[11px] text-danger/70 italic mt-0.5">* {item.special_instructions}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => { setEditingPrice({ itemId: item.id, currentPrice: parseFloat(item.unit_price) }); setNewPrice(item.unit_price); }}
                                                className="text-sm font-bold text-slate-700 hover:text-primary transition-colors cursor-pointer"
                                                disabled={item.status === 'cancelled' || isLocked}
                                                title="Click to override price"
                                            >
                                                ₹{parseFloat(item.total_price).toFixed(2)}
                                            </button>
                                            {item.status !== 'cancelled' && !isLocked && (
                                                <button
                                                    onClick={() => setConfirmDelete(item.id)}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete item"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Invoice Type */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
                            <h3 className="font-bold text-slate-800 mb-3 text-sm">Invoice Type</h3>
                            <div className="flex gap-2 flex-wrap">
                                {['non_gst', 'gst'].map(type => (
                                    <button
                                        key={type}
                                        onClick={() => setInvoiceType(type)}
                                        className={`px-5 py-2 rounded-xl font-medium text-sm capitalize transition-all border-2
                      ${invoiceType === type ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'}`}
                                    >
                                        {type === 'non_gst' ? 'Simple Invoice' : 'Tax Invoice (GST)'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Discount */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
                            <h3 className="font-bold text-slate-800 mb-3 text-sm">Discount</h3>
                            <div className="flex gap-3 flex-wrap">
                                <select
                                    value={discountType || ''}
                                    onChange={(e) => setDiscountType(e.target.value || null)}
                                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                                    disabled={isLocked}
                                >
                                    <option value="">No Discount</option>
                                    <option value="percentage">% Percentage</option>
                                    <option value="fixed">₹ Fixed</option>
                                </select>
                                {discountType && (
                                    <input
                                        type="number" min="0" step="0.01" value={discountValue}
                                        onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                                        className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-32"
                                        placeholder={discountType === 'percentage' ? '%' : '₹'}
                                        disabled={isLocked}
                                    />
                                )}
                            </div>
                        </div>

                        {/* Payment Mode */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
                            <h3 className="font-bold text-slate-800 mb-3 text-sm">Payment Mode</h3>
                            <div className="flex gap-2 flex-wrap">
                                {['cash', 'card', 'upi', 'other'].map(m => (
                                    <button
                                        key={m}
                                        onClick={() => setPaymentMode(m)}
                                        className={`px-5 py-2 rounded-xl font-medium text-sm capitalize transition-all border-2
                      ${paymentMode === m ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'}`}
                                        disabled={isLocked}
                                    >
                                        {m}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Totals */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-4">
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium">₹{subtotal.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="font-medium">₹{tax.toFixed(2)}</span></div>
                                {discAmt > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{discAmt.toFixed(2)}</span></div>}
                                <div className="flex justify-between border-t border-slate-200 pt-3 text-xl font-bold text-slate-800">
                                    <span>Grand Total</span><span className="text-primary">₹{grandTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Complete Button */}
                        <button
                            onClick={completeBilling}
                            disabled={isLocked}
                            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all
                ${isLocked ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'}`}
                        >
                            <Receipt size={24} /> Generate Invoice & Complete
                        </button>
                    </div>
                </div>

                {/* Price Edit Modal */}
                {editingPrice && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-amber-100 rounded-xl"><DollarSign size={24} className="text-amber-600" /></div>
                                <div>
                                    <h3 className="font-bold text-slate-800">Override Price</h3>
                                    <p className="text-xs text-slate-500">Current: ₹{editingPrice.currentPrice.toFixed(2)}</p>
                                </div>
                            </div>
                            <input
                                type="number" min="0" step="0.01" value={newPrice}
                                onChange={(e) => setNewPrice(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 text-lg font-bold mb-4" autoFocus
                            />
                            <div className="flex gap-3">
                                <button onClick={() => { setEditingPrice(null); setNewPrice(''); }} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
                                <button onClick={confirmPriceEdit} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover">Confirm</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {confirmDelete && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
                            <div className="mx-auto w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <AlertTriangle size={28} className="text-red-600" />
                            </div>
                            <h3 className="font-bold text-slate-800 text-lg mb-2">Delete Item?</h3>
                            <p className="text-slate-500 text-sm mb-6">Are you sure you want to remove this item from the order?</p>
                            <div className="flex gap-3">
                                <button onClick={() => setConfirmDelete(null)} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
                                <button onClick={() => deleteOrderItem(confirmDelete)} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700">Delete</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // ── Render: Order View (Menu + Cart) ──
    const renderOrderView = () => (
        <div className="h-full flex flex-col lg:flex-row overflow-hidden">
            {/* Menu */}
            <div className="flex-1 flex flex-col bg-slate-50 min-h-0 overflow-hidden">
                <div className="p-3 sm:p-4 bg-white border-b border-slate-200 flex items-center gap-3 shrink-0">
                    <button onClick={handleBack} className="flex items-center gap-2 text-slate-600 hover:text-primary bg-slate-100 p-2 sm:px-4 sm:py-2 rounded-xl transition-colors font-medium shrink-0">
                        <ArrowLeft size={20} /> <span className="hidden sm:inline">Back</span>
                    </button>
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="search"
                            placeholder="Search menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
                        />
                    </div>
                    {mode === 'dinein' && selectedTable && (
                        <span className="bg-primary/10 text-primary font-bold px-3 py-1.5 rounded-lg text-sm shrink-0">Table {selectedTable.table_no}</span>
                    )}
                    {mode === 'takeaway' && (
                        <span className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1.5 rounded-lg text-sm shrink-0">Takeaway</span>
                    )}
                </div>

                <div className="flex overflow-x-auto p-3 gap-2 bg-white border-b border-slate-200 shrink-0 no-scrollbar">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`whitespace-nowrap px-4 py-2 rounded-xl font-medium text-sm transition-colors
                ${activeCategory === cat.id ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {cat.id === 'all' && <Tag size={14} className="inline mr-1" />}{cat.name}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                        {filteredMenu.map(item => (
                            <div key={item.id} className={`flex flex-col bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${!item.is_available ? 'opacity-50' : 'hover:shadow-md border-slate-200'}`}>
                                <button onClick={() => item.is_available && addToCart(item)} disabled={!item.is_available} className="text-left flex-1">
                                    <div className="h-28 bg-slate-100 w-full relative">
                                        {item.image ? (
                                            <img src={getMenuItemImage(item)} alt={item.item_name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getMenuItemFallbackImage(item); }} className="w-full h-full object-cover p-1 rounded-xl" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300"><UtensilsCrossed size={28} /></div>
                                        )}
                                        {!item.is_available && (
                                            <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[1px]">
                                                <span className="bg-danger text-white px-2 py-0.5 rounded-full text-[10px] font-bold">Out of Stock</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-2">
                                        <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{item.item_name}</h4>
                                        <p className="text-primary font-bold mt-0.5 text-sm">
                                            ₹{parseFloat(mode === 'takeaway' ? (item.takeaway_price || item.price) : (item.dine_in_price || item.price)).toFixed(2)}
                                        </p>
                                    </div>
                                </button>
                                <button
                                    onClick={() => toggleStockOut(item.id)}
                                    className={`py-1.5 text-[10px] font-bold border-t transition-colors ${item.is_available ? 'text-red-500 hover:bg-red-50 border-slate-100' : 'text-green-600 hover:bg-green-50 border-slate-100'}`}
                                >
                                    {item.is_available ? 'Mark Stock Out' : 'Restore Stock'}
                                </button>
                            </div>
                        ))}
                    </div>
                    {filteredMenu.length === 0 && <div className="text-center py-12 text-slate-400">No items found</div>}
                </div>
            </div>

            {/* Cart */}
            <div className="w-full lg:w-[400px] bg-white flex flex-col border-l border-slate-200 shrink-0">
                {/* Cart header */}
                <div className="px-4 py-3 bg-slate-900 text-white shrink-0">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold flex items-center gap-2">
                            <ShoppingBag size={18} className="text-primary" />
                            {mode === 'dinein' && selectedTable ? `Table ${selectedTable.table_no}` : 'Takeaway'}
                        </h2>
                        {cart.length > 0 && (
                            <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                {cart.reduce((s, i) => s + i.quantity, 0)} items
                            </span>
                        )}
                    </div>
                    {existingOrder && (
                        <p className="text-[11px] text-slate-400 mt-0.5">Appending to #{existingOrder.order_number}</p>
                    )}
                </div>

                {/* Scrollable items area */}
                <div className="flex-1 overflow-y-auto">

                    {/* Existing kitchen items */}
                    {existingOrder?.items?.length > 0 && (
                        <div className="border-b border-slate-100">
                            <div className="px-4 pt-3 pb-1 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kitchen Items</h3>
                            </div>
                            <div className="px-3 pb-3 space-y-1">
                                {existingOrder.items.filter(i => i.status !== 'cancelled').map(item => (
                                    <div key={item.id} className="flex items-start justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-700 truncate">
                                                <span className="text-slate-400 mr-1">{item.quantity}×</span>{item.item_name}
                                            </p>
                                            {item.special_instructions && (
                                                <p className="text-[10px] text-amber-600 italic mt-0.5">📝 {item.special_instructions}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 ml-2 shrink-0">
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                                                item.status === 'preparing' ? 'bg-amber-100 text-amber-700' :
                                                item.status === 'ready' ? 'bg-green-100 text-green-700 animate-pulse' :
                                                'bg-slate-100 text-slate-500'
                                            }`}>{item.status}</span>
                                            <span className="text-sm font-bold text-slate-600">₹{parseFloat(item.total_price).toFixed(0)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty cart state */}
                    {cart.length === 0 && !existingOrder && (
                        <div className="flex flex-col items-center justify-center h-48 text-slate-300">
                            <ShoppingBag size={44} className="mb-2" />
                            <p className="text-sm font-medium">Cart is empty</p>
                            <p className="text-xs mt-0.5">Tap items on the left to add</p>
                        </div>
                    )}

                    {/* New cart items */}
                    {cart.length > 0 && (
                        <div className="px-3 pt-3 pb-2">
                            {existingOrder?.items?.length > 0 && (
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                    <h3 className="text-[11px] font-bold text-primary uppercase tracking-wider">New Items</h3>
                                </div>
                            )}
                            <div className="space-y-2">
                                {cart.map(item => (
                                    <div key={item.menu_item_id} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                                        {/* Item header row */}
                                        <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-sm text-slate-800 truncate">{item.item_name}</h4>
                                                <p className="text-xs text-primary font-semibold">₹{item.price.toFixed(2)} each</p>
                                            </div>
                                            <span className="font-bold text-sm text-slate-700 ml-2 shrink-0">
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </span>
                                        </div>

                                        {/* Qty controls + remove */}
                                        <div className="flex items-center justify-between px-3 pb-2">
                                            <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                <button
                                                    onClick={() => updateCartQty(item.menu_item_id, -1)}
                                                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors font-bold text-lg"
                                                >−</button>
                                                <span className="w-8 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateCartQty(item.menu_item_id, 1)}
                                                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-green-600 hover:bg-green-50 transition-colors font-bold text-lg"
                                                >+</button>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.menu_item_id)}
                                                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>

                                        {/* Note input */}
                                        <div className="px-3 pb-3">
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    placeholder="Add note (e.g. extra spicy)..."
                                                    value={item.special_instructions}
                                                    onChange={(e) => updateCartNote(item.menu_item_id, e.target.value)}
                                                    className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-slate-300"
                                                />
                                            </div>
                                            {/* Quick-add note chips */}
                                            <div className="flex flex-wrap gap-1 mt-1.5">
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
                                                            updateCartNote(item.menu_item_id, updated);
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
                </div>

                {/* Footer action */}
                {cart.length > 0 && (
                    <div className="p-4 bg-white border-t border-slate-200 shrink-0 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-semibold text-slate-500">New Items Total</span>
                            <span className="text-lg font-black text-primary">₹{cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            onClick={placeOrder}
                            className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/30 active:scale-[0.98] transition-all"
                        >
                            <Send size={18} /> {existingOrder ? 'Send to Kitchen' : 'Place Order & KOT'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    // ── Render: Tables Grid ──
    const renderGrid = () => {
        if (mode === 'dinein') {
            return (
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-bold text-slate-800">Dine-In Tables</h2>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full border-2 border-slate-300 bg-white"></span>Available</span>
                            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary"></span>Occupied</span>
                            <span className="flex items-center gap-1.5"><Lock size={11} className="text-red-400" />Locked</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                        {tables.map(table => {
                            const isLockedByOther = table.is_locked && table.lock_holder_id !== user?.id;
                            const isLockedBySelf  = table.is_locked && table.lock_holder_id === user?.id;
                            const isOccupied = table.status === 'occupied';

                            return (
                                <div key={table.id} className={`relative rounded-2xl border-2 overflow-hidden transition-all shadow-sm
                  ${!table.is_active ? 'opacity-40 bg-slate-100 border-slate-200 cursor-not-allowed' : ''}
                  ${isLockedByOther ? 'opacity-50' : ''}
                  ${isOccupied && !isLockedByOther
                      ? 'bg-primary/5 border-primary shadow-primary/10 shadow-md'
                      : !isOccupied && table.is_active ? 'bg-white border-slate-200 hover:border-primary/40 hover:shadow-md' : ''}
                `}>
                                    {/* Status badges */}
                                    {isLockedByOther && (
                                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow">
                                            <Lock size={9} /> {table.locked_by_name?.split(' ')[0]}
                                        </div>
                                    )}
                                    {isLockedBySelf && (
                                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 shadow">
                                            <Unlock size={9} /> You
                                        </div>
                                    )}
                                    {isOccupied && !isLockedByOther && (
                                        <div className="absolute top-2.5 right-2.5">
                                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse block"></span>
                                        </div>
                                    )}

                                    {/* Main clickable body */}
                                    <button
                                        onClick={() => table.is_active && !isLockedByOther && handleTableClick(table)}
                                        disabled={isLockedByOther || !table.is_active}
                                        className="w-full pt-5 pb-3 px-3 text-center disabled:cursor-not-allowed"
                                    >
                                        <div className={`mx-auto w-12 h-12 rounded-2xl flex items-center justify-center mb-2 ${
                                            isOccupied && !isLockedByOther ? 'bg-primary/15' : 'bg-slate-100'
                                        }`}>
                                            <UtensilsCrossed size={22} className={isOccupied && !isLockedByOther ? 'text-primary' : 'text-slate-400'} />
                                        </div>
                                        <p className={`font-black text-lg leading-none ${
                                            isOccupied && !isLockedByOther ? 'text-primary' : 'text-slate-800'
                                        }`}>{table.table_no}</p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">{table.capacity} Pax</p>
                                        {isOccupied && !isLockedByOther && (
                                            <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] bg-primary text-white font-bold px-2 py-0.5 rounded-full">
                                                Occupied
                                            </span>
                                        )}
                                        {isLockedByOther && (
                                            <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">
                                                <Lock size={8} /> Locked
                                            </span>
                                        )}
                                    </button>

                                    {/* Action bar */}
                                    <div className="flex border-t border-slate-100">
                                        {isOccupied ? (
                                            <>
                                                <button
                                                    onClick={() => handleTableClick(table)}
                                                    disabled={isLockedByOther}
                                                    className="flex-1 py-2 text-xs font-bold text-primary hover:bg-primary/5 flex items-center justify-center gap-1 transition-colors border-r border-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                                >
                                                    <Plus size={12} /> Add
                                                </button>
                                                <button
                                                    onClick={() => openBilling(table.current_order_id, table)}
                                                    disabled={isLockedByOther || !table.current_order_id}
                                                    className="flex-1 py-2 text-xs font-bold text-emerald-600 hover:bg-emerald-50 flex items-center justify-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                                >
                                                    <Receipt size={12} /> Bill
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => handleTableClick(table)}
                                                disabled={isLockedByOther || !table.is_active}
                                                className="w-full py-2 text-xs font-bold text-primary hover:bg-primary/5 flex items-center justify-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                            >
                                                <Plus size={12} /> New Order
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        } else {
            // Takeaway
            const takeawayOrders = activeOrders.filter(o => o.order_type === 'takeaway');
            
            return (
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-bold text-slate-800">Takeaway Orders</h2>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                        <button
                            onClick={() => {
                                setSelectedTable(null);
                                setExistingOrder(null);
                                setCart([]);
                                setView('order');
                            }}
                            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white p-4 rounded-2xl font-bold text-base flex flex-col items-center justify-center gap-3 shadow-lg shadow-emerald-600/30 hover:shadow-xl active:scale-[0.98] transition-all h-32"
                        >
                            <Package size={28} />
                            New Takeaway
                        </button>

                        {takeawayOrders.map(order => (
                            <button
                                key={order.id}
                                onClick={() => {
                                    setSelectedTable(null);
                                    setCart([]);
                                    setExistingOrder(order);
                                    setView('order');
                                }}
                                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between h-32 active:scale-95"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-bold text-lg text-slate-800 line-clamp-1 flex-1 pr-2">#{order.order_number}</h3>
                                        <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0">
                                            {order.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        {order.items?.length || 0} items
                                    </p>
                                </div>
                                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                                    <Plus size={12} /> Add more items
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            );
        }
    };

    // ── Render: Active Orders Tab ──
    const renderActiveOrders = () => {
        const selectedOrder = activeOrders.find(o => o.id === selectedOrderId);

        return (
            <div className="h-full flex flex-col md:flex-row overflow-hidden gap-6 p-4 bg-slate-100">
                {/* Left list */}
                <div className="w-full md:w-1/3 lg:w-1/4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden shrink-0">
                    <div className="p-4 bg-slate-900 text-white border-b border-slate-800">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Receipt size={20} className="text-emerald-400" /> Active Orders
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">Select an order to bill</p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {activeOrders.map(order => {
                            const table = order.table_id ? tables.find(t => t.id === order.table_id) : null;
                            const locked = table?.is_locked && table.lock_holder_id !== user?.id;
                            return (
                                <button
                                    key={order.id}
                                    onClick={() => setSelectedOrderId(order.id)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between
                    ${selectedOrderId === order.id ? 'bg-emerald-50 border-emerald-500 shadow-sm ring-1 ring-emerald-500' : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'}
                    ${locked ? 'border-l-4 border-l-red-400' : ''}`}
                                >
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 flex-wrap">
                                            {order.table_no ? `Table ${order.table_no}` : 'Takeaway'}
                                            {locked && (
                                                <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                                                    <Lock size={10} /> {table.locked_by_name?.split(' ')[0] || 'Waiter'}
                                                </span>
                                            )}
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-1">Order #{order.order_number}</p>
                                        <div className="mt-2 text-sm font-semibold text-emerald-600">
                                            ₹{parseFloat(order.total_amount).toFixed(2)}
                                        </div>
                                    </div>
                                    <ChevronRight size={20} className={selectedOrderId === order.id ? 'text-emerald-500' : 'text-slate-400'} />
                                </button>
                            );
                        })}
                        {activeOrders.length === 0 && (
                            <div className="p-8 text-center text-slate-400">No active orders found.</div>
                        )}
                    </div>
                </div>

                {/* Right billing workspace */}
                <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {selectedOrder ? (
                        (() => {
                            // Set billingOrder to the selected order when it changes
                            if (billingOrder?.id !== selectedOrder.id) {
                                setBillingOrder(selectedOrder);
                                setDiscountType(selectedOrder.discount_type || null);
                                setDiscountValue(parseFloat(selectedOrder.discount_value) || 0);
                                setInvoiceType(selectedOrder.invoice_type || 'non_gst');
                            }
                            return renderBillingWorkspace();
                        })()
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 h-full">
                            <Banknote size={64} className="mb-4 opacity-20" />
                            <p className="text-xl font-medium">Select an order to generate bill</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // ── Main Render ──
    if (loading) return <div className="h-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

    // If in billing view inside tables tab, render billing workspace directly
    if (tab === 'tables' && view === 'billing') {
        return renderBillingWorkspace();
    }

    if (tab === 'tables' && view === 'order') {
        return renderOrderView();
    }

    // Tables tab - grid view
    if (tab === 'tables') {
        return (
            <div className="h-full flex flex-col bg-slate-100 overflow-hidden">
                {/* Mode toggle */}
                <div className="bg-white border-b border-slate-200 p-4 shrink-0">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMode('dinein')}
                            className={`flex-1 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all border-2
                ${mode === 'dinein' ? 'bg-primary text-white border-primary shadow-lg shadow-primary/30' : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'}`}
                        >
                            <Store size={24} /> DINE-IN
                        </button>
                        <button
                            onClick={() => setMode('takeaway')}
                            className={`flex-1 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all border-2
                ${mode === 'takeaway' ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/30' : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'}`}
                        >
                            <Package size={24} /> TAKE-AWAY
                        </button>
                    </div>
                </div>
                {renderGrid()}
            </div>
        );
    }

    // Active Orders tab
    if (tab === 'activeOrders') {
        return renderActiveOrders();
    }

    return null;
}