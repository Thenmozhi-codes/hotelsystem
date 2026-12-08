import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useSocket } from '../../contexts/SocketContext';
import {
  ReceiptText, CreditCard, Banknote, IndianRupee, Printer, CheckCircle2, ChevronRight,
  Lock, Link2, AlertTriangle, Trash2, DollarSign, X
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function CashierBilling() {
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Table lock status tracking
  const [tableLocks, setTableLocks] = useState({}); // { tableId: { locked, lockedBy } }

  // Billing State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [discountType, setDiscountType] = useState('none'); // none, percentage, fixed
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash'); // cash, card, upi
  const [invoiceType, setInvoiceType] = useState('non_gst'); // non_gst, gst

  // Item-level edit state
  const [editingPrice, setEditingPrice] = useState(null); // { itemId, currentPrice }
  const [newPrice, setNewPrice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null); // order item id

  // Derived Totals
  const [totals, setTotals] = useState({ subtotal: 0, discount: 0, taxAmount: 0, finalTotal: 0 });

  const { socket } = useSocket();

  useEffect(() => {
    fetchActiveOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Listen for order updates
    socket.on('table:opened', fetchActiveOrders);
    socket.on('table:closed', fetchActiveOrders);
    socket.on('order:created', fetchActiveOrders);
    socket.on('order:updated', fetchActiveOrders);
    socket.on('order:items_added', fetchActiveOrders);
    socket.on('kot:generated', fetchActiveOrders);
    socket.on('table:group_created', fetchActiveOrders);
    socket.on('table:group_dissolved', fetchActiveOrders);

    // Listen for table lock events
    socket.on('table:locked', (data) => {
      setTableLocks(prev => ({
        ...prev,
        [data.tableId]: { locked: true, lockedBy: data.lockedBy }
      }));
    });

    socket.on('table:unlocked', (data) => {
      setTableLocks(prev => ({
        ...prev,
        [data.tableId]: { locked: false, lockedBy: null }
      }));
    });

    // Listen for item-level status changes
    socket.on('kot:item_status_changed', (data) => {
      // Refresh selected order if it matches
      if (selectedOrder && data.kot) {
        fetchActiveOrders();
      }
    });

    socket.on('kot:status_changed', () => {
      fetchActiveOrders();
    });

    return () => {
      socket.off('table:opened');
      socket.off('table:closed');
      socket.off('order:created');
      socket.off('order:updated');
      socket.off('order:items_added');
      socket.off('kot:generated');
      socket.off('table:locked');
      socket.off('table:unlocked');
      socket.off('table:group_created');
      socket.off('table:group_dissolved');
      socket.off('kot:item_status_changed');
      socket.off('kot:status_changed');
    };
  }, [socket, selectedOrder]);

  // Recalculate totals when selectedOrder or discount changes
  useEffect(() => {
    if (selectedOrder) {
      const activeItems = selectedOrder.items.filter(item => item.status !== 'cancelled');
      const subtotal = activeItems.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);

      let discount = 0;
      if (discountType === 'percentage') {
        discount = subtotal * (discountValue / 100);
      } else if (discountType === 'fixed') {
        discount = parseFloat(discountValue) || 0;
      }

      const discountedSubtotal = Math.max(0, subtotal - discount);

      // Calculate tax per item on discounted price proportionally
      let totalTax = 0;
      if (invoiceType === 'gst' && subtotal > 0) {
        activeItems.forEach(item => {
          const itemProportion = parseFloat(item.total_price) / subtotal;
          const itemDiscountedTotal = parseFloat(item.total_price) - (discount * itemProportion);
          const itemTax = itemDiscountedTotal * (item.gst_percentage / 100);
          totalTax += itemTax;
        });
      }

      const finalTotal = Math.round(discountedSubtotal + totalTax); // Round off to nearest integer

      setTotals({
        subtotal,
        discount,
        taxAmount: totalTax,
        finalTotal
      });
    }
  }, [selectedOrder, discountType, discountValue, invoiceType]);

  const fetchActiveOrders = async () => {
    try {
      const res = await api.get('/orders/active');
      setActiveOrders(res.data.data);

      // If currently selected order is updated, refresh it
      if (selectedOrder) {
        const updated = res.data.data.find(o => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
        else setSelectedOrder(null); // Order was closed
      }
    } catch (error) {
      console.error('Error fetching active orders', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSelect = (order) => {
    setSelectedOrder(order);
    setDiscountType('none');
    setDiscountValue(0);
    setPaymentMethod('cash');
    setInvoiceType('non_gst');
  };

  // Check if a table is locked
  const isTableLocked = (tableId) => {
    return tableLocks[tableId]?.locked || false;
  };

  const getTableLockInfo = (tableId) => {
    return tableLocks[tableId]?.lockedBy || null;
  };

  // Refresh just the selected order
  const refreshSelectedOrder = async () => {
    if (!selectedOrder) return;
    try {
      const res = await api.get(`/orders/${selectedOrder.id}`);
      setSelectedOrder(res.data.data);
    } catch (e) {
      console.error('Error refreshing order', e);
    }
  };

  const deleteOrderItem = async (itemId) => {
    if (!selectedOrder) return;
    try {
      await api.delete(`/orders/${selectedOrder.id}/items/${itemId}`);
      await refreshSelectedOrder();
      setConfirmDelete(null);
      toast.success('Item removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error removing item');
    }
  };

  const confirmPriceEdit = async () => {
    if (!editingPrice || !newPrice || !selectedOrder) return;
    try {
      await api.patch(`/orders/${selectedOrder.id}/items/${editingPrice.itemId}/price`, {
        new_price: parseFloat(newPrice)
      });
      await refreshSelectedOrder();
      setEditingPrice(null);
      setNewPrice('');
      toast.success('Price updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating price');
    }
  };

  const generateInvoiceAndSettle = async () => {
    if (!selectedOrder) return;

    // Final check: is the table locked?
    if (selectedOrder.table_id && isTableLocked(selectedOrder.table_id)) {
      const locker = getTableLockInfo(selectedOrder.table_id);
      toast.error(`Cannot bill: Table is being operated by ${locker?.fullName || 'a waiter'}`);
      return;
    }

    try {
      // 1. Generate Invoice
      const invoiceData = {
        order_id: selectedOrder.id,
        invoice_type: invoiceType,
        discount_type: discountType !== 'none' ? discountType : null,
        discount_value: parseFloat(discountValue) || 0
      };

      const res = await api.post('/billing/generate', invoiceData);
      const invoiceId = res.data.data.id || res.data.data; // Depending on API response format

      // 2. Register Payment to close table
      await api.post('/billing/payment', {
        invoice_id: invoiceId,
        payment_mode: paymentMethod,
        amount: totals.finalTotal
      });

      toast.success('Invoice Generated & Table Closed!');

      // 3. Clear Selection
      setSelectedOrder(null);
      fetchActiveOrders();

    } catch (error) {
      toast.error(error.response?.data?.message || 'Error generating invoice');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading Cashier Console...</div>;

  // Group orders by group_id for display
  const groupedOrderMap = {};
  activeOrders.forEach(order => {
    // We check if order has table info with group
    if (order.table_no) {
      // Check tableLocks to enrich data
    }
  });

  return (
    <>
    <div className="h-[calc(100vh-8rem)] min-h-[600px] flex flex-col md:flex-row overflow-hidden gap-6">

      {/* LEFT: ACTIVE ORDERS LIST */}
      <div className="w-full md:w-1/3 lg:w-1/4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden shrink-0">
        <div className="p-4 bg-slate-900 text-white border-b border-slate-800">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ReceiptText size={20} className="text-emerald-400" /> Active Orders
          </h2>
          <p className="text-xs text-slate-400 mt-1">Select an order to bill</p>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {activeOrders.map(order => {
            const locked = order.table_id ? isTableLocked(order.table_id) : false;
            const lockHolder = order.table_id ? getTableLockInfo(order.table_id) : null;

            return (
              <button
                key={order.id}
                onClick={() => handleOrderSelect(order)}
                className={`
                  w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between
                  ${selectedOrder?.id === order.id
                    ? 'bg-emerald-50 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                    : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-slate-50'}
                  ${locked ? 'border-l-4 border-l-red-400' : ''}
                `}
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 flex-wrap">
                    {order.table_no ? `Table ${order.table_no}` : 'Takeaway'}
                    {locked && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        <Lock size={10} /> {lockHolder?.fullName?.split(' ')[0] || 'Waiter'}
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Order #{order.order_number}</p>
                  <div className="mt-2 text-sm font-semibold text-emerald-600">
                    ₹{parseFloat(order.total_amount).toFixed(2)}
                  </div>
                </div>
                <ChevronRight size={20} className={selectedOrder?.id === order.id ? 'text-emerald-500' : 'text-slate-400'} />
              </button>
            );
          })}
          {activeOrders.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              No active orders found.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: BILLING WORKSPACE */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
        {!selectedOrder ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Banknote size={64} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">Select an order to generate bill</p>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {selectedOrder.table_no ? `Table ${selectedOrder.table_no}` : 'Takeaway'} Billing
                </h2>
                <p className="text-sm text-slate-500">Order: {selectedOrder.order_number}</p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 bg-amber-100 text-amber-700 font-bold rounded-full text-sm">
                  {selectedOrder.status.toUpperCase()}
                </span>
                <p className="text-xs text-slate-400 mt-2">Server: {selectedOrder.waiter_name}</p>
              </div>
            </div>

            {/* Lock Warning Banner */}
            {selectedOrder.table_id && isTableLocked(selectedOrder.table_id) && (
              <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <div className="shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Lock size={20} className="text-red-500" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-red-700 text-sm">Table is Currently Locked</p>
                  <p className="text-xs text-red-600">
                    <strong>{getTableLockInfo(selectedOrder.table_id)?.fullName || 'A waiter'}</strong> is actively operating this table.
                    Billing is blocked until the waiter releases the table.
                  </p>
                </div>
                <AlertTriangle size={24} className="text-red-400 shrink-0 animate-pulse" />
              </div>
            )}

            {/* Content Split: Items & Calculation */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden gap-0 bg-white">

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 lg:p-8 border-r border-slate-200/80 bg-white">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm flex items-center gap-2">
                    <span className="w-1 h-5 bg-primary rounded-full"></span>
                    Order Items
                  </h3>
                  <span className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                    {selectedOrder.items?.length || 0} items
                  </span>
                </div>

                <div className="space-y-1">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className={`group flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${item.status === 'cancelled'
                          ? 'bg-red-50/50 hover:bg-red-50'
                          : 'hover:bg-slate-50/80'
                        }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p
                            className={`font-medium text-sm ${item.status === 'cancelled'
                                ? 'line-through text-slate-400'
                                : 'text-slate-800'
                              }`}
                          >
                            {item.quantity}× {item.item_name}
                          </p>
                          {/* Status badge */}
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full leading-none ${item.status === 'preparing' ? 'bg-amber-100 text-amber-700' : ''} ${item.status === 'ready' ? 'bg-green-100 text-green-700' : ''} ${item.status === 'ordered' ? 'bg-slate-100 text-slate-500' : ''} ${item.status === 'served' ? 'bg-blue-100 text-blue-700' : ''} ${item.status === 'cancelled' ? 'bg-red-100 text-red-600' : ''}`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          ₹{item.unit_price || item.price} × {item.quantity}
                          {item.status === 'cancelled' && (
                            <span className="ml-2 text-danger font-semibold">(CANCELLED)</span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Price — click to edit */}
                        <button
                          disabled={item.status === 'cancelled'}
                          onClick={() => {
                            setEditingPrice({ itemId: item.id, currentPrice: parseFloat(item.unit_price) });
                            setNewPrice(item.unit_price?.toString());
                          }}
                          className={`font-bold text-sm transition-colors disabled:pointer-events-none ${item.status === 'cancelled' ? 'text-slate-400' : 'text-slate-800 hover:text-primary'}`}
                          title="Click to override price"
                        >
                          ₹{parseFloat(item.total_price).toFixed(2)}
                        </button>
                        {/* Delete */}
                        {item.status !== 'cancelled' && (
                          <button
                            onClick={() => setConfirmDelete(item.id)}
                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            title="Remove item"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {(!selectedOrder.items || selectedOrder.items.length === 0) && (
                  <div className="text-center py-12 text-slate-400 text-sm">
                    No items in this order
                  </div>
                )}
              </div>

              {/* Billing Calculations */}
              <div className="w-full lg:w-[420px] bg-gradient-to-br from-slate-50/80 to-white p-6 lg:p-8 flex flex-col overflow-y-auto border-t lg:border-t-0 lg:border-l border-slate-200/80">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm flex items-center gap-2 mb-6">
                  <span className="w-1 h-5 bg-primary rounded-full"></span>
                  Summary
                </h3>

                {/* Totals */}
                <div className="space-y-3 text-slate-600 border-b border-slate-200/80 pb-5 mb-5">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800">₹{totals.subtotal.toFixed(2)}</span>
                  </div>

                  {/* Invoice Type */}
                  <div className="pt-1">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Invoice Type
                    </label>
                    <div className="relative">
                      <select
                        value={invoiceType}
                        onChange={(e) => setInvoiceType(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
                      >
                        <option value="non_gst">Simple Invoice (No GST)</option>
                        <option value="gst">Tax Invoice (Apply GST)</option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Discount */}
                  <div className="pt-1">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Apply Discount
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <select
                          value={discountType}
                          onChange={(e) => {
                            setDiscountType(e.target.value);
                            if (e.target.value === 'none') setDiscountValue(0);
                          }}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
                        >
                          <option value="none">No Discount</option>
                          <option value="percentage">% Percentage</option>
                          <option value="fixed">₹ Fixed</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                      {discountType !== 'none' && (
                        <input
                          type="number"
                          min="0"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(e.target.value)}
                          className="w-24 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="Value"
                        />
                      )}
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-sm text-danger mt-2">
                        <span>Discount Applied</span>
                        <span className="font-semibold">-₹{totals.discount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-sm">
                    <span>Estimated Tax (GST)</span>
                    <span className="font-semibold text-slate-800">₹{totals.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Round Off</span>
                    <span>₹{(totals.finalTotal - (totals.subtotal - totals.discount + totals.taxAmount)).toFixed(2)}</span>
                  </div>
                </div>

                {/* Final Total */}
                <div className="flex justify-between items-center mb-6 bg-primary/5 -mx-2 px-4 py-3 rounded-xl">
                  <span className="text-sm font-bold text-slate-700">Grand Total</span>
                  <span className="text-2xl font-black text-emerald-600">₹{totals.finalTotal.toFixed(2)}</span>
                </div>

                {/* Payment Methods */}
                <div className="mb-6">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'cash', label: 'Cash', icon: '💰' },
                      { id: 'card', label: 'Card', icon: '💳' },
                      { id: 'upi', label: 'UPI', icon: '📱' },
                    ].map(({ id, label, icon }) => (
                      <button
                        key={id}
                        onClick={() => setPaymentMethod(id)}
                        className={`py-3 rounded-xl text-sm font-bold flex flex-col items-center justify-center gap-1 transition-all duration-200 ${paymentMethod === id
                            ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-[1.02]'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                      >
                        <span className="text-lg">{icon}</span>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-auto pt-4">
                  {selectedOrder.table_id && isTableLocked(selectedOrder.table_id) ? (
                    <div className="relative">
                      <button
                        disabled
                        className="w-full bg-red-100 text-red-500 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 cursor-not-allowed border-2 border-red-200"
                      >
                        <Lock size={20} /> Billing Blocked — Waiter Active
                      </button>
                      <p className="text-xs text-red-400 mt-1 text-center">
                        Table is currently locked by a waiter
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={generateInvoiceAndSettle}
                      className="w-full bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-lg shadow-slate-900/20 transition-all duration-300 active:scale-[0.98] hover:shadow-xl"
                    >
                      <Printer size={22} /> Generate Bill & Print
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>

    {/* ── Modals ── */}
    <PriceEditModal
      editingPrice={editingPrice}
      newPrice={newPrice}
      setNewPrice={setNewPrice}
      onConfirm={confirmPriceEdit}
      onCancel={() => { setEditingPrice(null); setNewPrice(''); }}
    />
    <DeleteConfirmModal
      itemId={confirmDelete}
      onConfirm={deleteOrderItem}
      onCancel={() => setConfirmDelete(null)}
    />
    </>
  );
}

// ── Price Edit Modal ─────────────────────────────────────────────────────────
function PriceEditModal({ editingPrice, newPrice, setNewPrice, onConfirm, onCancel }) {
  if (!editingPrice) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 bg-amber-100 rounded-xl"><DollarSign size={24} className="text-amber-600" /></div>
          <div>
            <h3 className="font-bold text-slate-800">Override Price</h3>
            <p className="text-xs text-slate-500">Current: ₹{editingPrice.currentPrice.toFixed(2)}</p>
          </div>
        </div>
        <input
          type="number" min="0" step="0.01"
          value={newPrice}
          onChange={(e) => setNewPrice(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-4 py-3 text-xl font-bold mb-4 focus:outline-none focus:border-primary"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-hover">Confirm</button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm Modal ─────────────────────────────────────────────────────
function DeleteConfirmModal({ itemId, onConfirm, onCancel }) {
  if (!itemId) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
        <div className="mx-auto w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle size={28} className="text-red-600" />
        </div>
        <h3 className="font-bold text-slate-800 text-lg mb-2">Remove Item?</h3>
        <p className="text-slate-500 text-sm mb-6">This removes the item from the active order. Cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 border border-slate-300 rounded-xl font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
          <button onClick={() => onConfirm(itemId)} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700">Remove</button>
        </div>
      </div>
    </div>
  );
}