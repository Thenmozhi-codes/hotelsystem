import { useState, useEffect, useMemo } from 'react';
import api from '../../api/axios';
import { Receipt, Search, FileText, ChevronLeft, ChevronRight, Printer, X, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 10;

export default function CashierHistory() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Modal State
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loadingInvoice, setLoadingInvoice] = useState(false);

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const res = await api.get('/billing');
            setInvoices(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch invoice history');
        } finally {
            setLoading(false);
        }
    };

    const handleViewInvoice = async (id) => {
        setLoadingInvoice(true);
        try {
            const res = await api.get(`/billing/invoice/${id}`);
            setSelectedInvoice(res.data.data);
            setIsModalOpen(true);
        } catch (error) {
            toast.error('Failed to fetch invoice details');
        } finally {
            setLoadingInvoice(false);
        }
    };

    // Filter invoices based on search
    const filteredInvoices = useMemo(() => {
        if (!searchQuery.trim()) return invoices;
        const query = searchQuery.toLowerCase().trim();
        return invoices.filter(inv =>
            (inv.invoice_number || '').toLowerCase().includes(query) ||
            (inv.order_number || '').toLowerCase().includes(query) ||
            (inv.generated_by_name || '').toLowerCase().includes(query)
        );
    }, [invoices, searchQuery]);

    // Pagination
    const totalItems = filteredInvoices.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    // Reset to first page when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    const handlePrint = () => {
        window.print();
    };

    // Helper to get status badge
    const getStatusBadge = (invoice) => {
        // Assume there's a status field, if not, we can derive from payments
        const isPaid = invoice.payments && invoice.payments.length > 0;
        if (isPaid) {
            return <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">Paid</span>;
        }
        return <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">Pending</span>;
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-50 to-white shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Receipt className="text-primary" size={28} />
                        Invoice History
                    </h1>
                    <p className="text-slate-500 text-sm mt-0.5">
                        {totalItems} invoice{totalItems !== 1 ? 's' : ''} found
                    </p>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="search"
                        placeholder="Search by invoice, order, or cashier..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm bg-white transition-all"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto p-6 pt-4">
                {loading ? (
                    <div className="space-y-3 animate-pulse">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-16 bg-slate-100 rounded-xl" />
                        ))}
                    </div>
                ) : paginatedInvoices.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <Receipt className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-slate-700 font-medium">No invoices found</h3>
                        <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto -mx-4 px-4">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b-2 border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="pb-3 font-semibold">Date & Time</th>
                                    <th className="pb-3 font-semibold">Invoice</th>
                                    <th className="pb-3 font-semibold">Order</th>
                                    <th className="pb-3 font-semibold">Table</th>
                                    <th className="pb-3 font-semibold text-right">Amount</th>
                                    <th className="pb-3 font-semibold text-center">Cashier</th>
                                    <th className="pb-3 font-semibold text-center">Status</th>
                                    <th className="pb-3 font-semibold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginatedInvoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="py-4">
                                            <div className="font-medium text-slate-800">{format(new Date(inv.created_at), 'dd MMM yyyy')}</div>
                                            <div className="text-xs text-slate-400">{format(new Date(inv.created_at), 'hh:mm a')}</div>
                                        </td>
                                        <td className="py-4 font-mono font-semibold text-primary text-sm">{inv.invoice_number}</td>
                                        <td className="py-4 text-slate-600 text-sm">{inv.order_number}</td>
                                        <td className="py-4 text-slate-600 text-sm">{inv.table_no ? `${inv.table_no}` : 'Takeaway'}</td>
                                        <td className="py-4 font-bold text-slate-800 text-right">₹{parseFloat(inv.grand_total).toFixed(2)}</td>
                                        <td className="py-4 text-slate-600 text-sm text-center">{inv.generated_by_name || '—'}</td>
                                        <td className="py-4 text-center">{getStatusBadge(inv)}</td>
                                        <td className="py-4 text-right">
                                            <button
                                                onClick={() => handleViewInvoice(inv.id)}
                                                disabled={loadingInvoice}
                                                className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                                                title="View Invoice"
                                            >
                                                <FileText size={18} />
                                                <span className="text-xs font-medium hidden sm:inline">View</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-200">
                        <div className="text-xs text-slate-500">
                            Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} of {totalItems}
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            {[...Array(totalPages)].map((_, i) => {
                                const page = i + 1;
                                // Show limited page numbers with ellipsis
                                if (
                                    page === 1 ||
                                    page === totalPages ||
                                    Math.abs(page - currentPage) <= 1
                                ) {
                                    return (
                                        <button
                                            key={page}
                                            onClick={() => handlePageChange(page)}
                                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === page
                                                    ? 'bg-primary text-white shadow-sm shadow-primary/20'
                                                    : 'text-slate-600 hover:bg-slate-100'
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    );
                                }
                                if (page === currentPage - 2 || page === currentPage + 2) {
                                    return <span key={page} className="w-8 text-center text-slate-400">…</span>;
                                }
                                return null;
                            })}
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Invoice Modal */}
            {isModalOpen && selectedInvoice && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/80 shrink-0">
                            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Receipt size={22} className="text-primary" /> Invoice Details
                            </h2>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handlePrint}
                                    className="p-2 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                    title="Print"
                                >
                                    <Printer size={18} />
                                </button>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-2 text-slate-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body - Receipt Style */}
                        <div className="p-6 overflow-y-auto flex-1 bg-white" id="invoice-print">
                            <div className="text-center mb-6">
                                <h3 className="text-2xl font-extrabold text-slate-800">{selectedInvoice.settings?.restaurant_name || 'Restaurant'}</h3>
                                <p className="text-sm text-slate-500">{selectedInvoice.settings?.address || 'Address'}</p>
                                {selectedInvoice.settings?.phone && (
                                    <p className="text-xs text-slate-400 mt-1">📞 {selectedInvoice.settings.phone}</p>
                                )}
                                {selectedInvoice.settings?.gstin && (
                                    <p className="text-xs text-slate-400">GST: {selectedInvoice.settings.gstin}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 mb-6 pb-4 border-b border-dashed border-slate-200">
                                <div>
                                    <p><span className="font-semibold">Invoice:</span> {selectedInvoice.invoice_number}</p>
                                    <p><span className="font-semibold">Date:</span> {format(new Date(selectedInvoice.created_at), 'dd MMM yyyy, hh:mm a')}</p>
                                </div>
                                <div className="text-right">
                                    <p><span className="font-semibold">Order:</span> {selectedInvoice.order_number}</p>
                                    <p><span className="font-semibold">Table:</span> {selectedInvoice.table_no ? `T-${selectedInvoice.table_no}` : 'Takeaway'}</p>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="mb-6">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-slate-500 uppercase text-xs">
                                            <th className="text-left pb-2 font-semibold">Item</th>
                                            <th className="text-center pb-2 font-semibold">Qty</th>
                                            <th className="text-right pb-2 font-semibold">Price</th>
                                            <th className="text-right pb-2 font-semibold">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-slate-700 divide-y divide-slate-100">
                                        {selectedInvoice.items?.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="py-2.5">{item.item_name}</td>
                                                <td className="py-2.5 text-center">{item.quantity}</td>
                                                <td className="py-2.5 text-right">₹{parseFloat(item.unit_price).toFixed(2)}</td>
                                                <td className="py-2.5 text-right font-medium">₹{parseFloat(item.total_price).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals */}
                            <div className="space-y-2 text-sm text-slate-600 mb-6 pt-4 border-t border-dashed border-slate-200">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>₹{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span>
                                </div>
                                {parseFloat(selectedInvoice.discount_amount) > 0 && (
                                    <div className="flex justify-between text-danger">
                                        <span>Discount</span>
                                        <span>-₹{parseFloat(selectedInvoice.discount_amount).toFixed(2)}</span>
                                    </div>
                                )}
                                {parseFloat(selectedInvoice.total_tax) > 0 && (
                                    <div className="flex justify-between">
                                        <span>Tax (GST)</span>
                                        <span>₹{parseFloat(selectedInvoice.total_tax).toFixed(2)}</span>
                                    </div>
                                )}
                                {parseFloat(selectedInvoice.service_charge) > 0 && (
                                    <div className="flex justify-between">
                                        <span>Service Charge</span>
                                        <span>₹{parseFloat(selectedInvoice.service_charge).toFixed(2)}</span>
                                    </div>
                                )}
                                {parseFloat(selectedInvoice.round_off) !== 0 && (
                                    <div className="flex justify-between text-xs text-slate-400">
                                        <span>Round Off</span>
                                        <span>₹{parseFloat(selectedInvoice.round_off).toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-lg font-bold text-slate-800 pt-2 border-t border-slate-200">
                                    <span>Grand Total</span>
                                    <span className="text-primary">₹{parseFloat(selectedInvoice.grand_total).toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Payment Details */}
                            {selectedInvoice.payments?.length > 0 && (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <h4 className="font-bold text-sm text-slate-700 mb-2 flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"></span>
                                        Payment Breakdown
                                    </h4>
                                    {selectedInvoice.payments.map((p, i) => (
                                        <div key={i} className="flex justify-between text-sm text-slate-600 mb-1 last:mb-0">
                                            <span className="capitalize">{p.payment_mode}</span>
                                            <span className="font-bold text-emerald-600">₹{parseFloat(p.amount).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-slate-200 flex justify-end gap-3 bg-slate-50/80 shrink-0">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg transition-colors"
                            >
                                Close
                            </button>
                            <button
                                onClick={handlePrint}
                                className="px-5 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                            >
                                <Printer size={16} /> Print
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}