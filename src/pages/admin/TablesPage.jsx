import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Edit2, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

export default function TablesPage() {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTable, setCurrentTable] = useState(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10; // Number of tables per page

    useEffect(() => {
        fetchTables();
    }, []);

    const fetchTables = async () => {
        try {
            const res = await api.get('/tables');
            setTables(res.data.data);
            // Reset to first page when data changes
            setCurrentPage(1);
        } catch (error) {
            console.error('Error fetching tables:', error);
            toast.error('Failed to load tables');
        } finally {
            setLoading(false);
        }
    };

    const openModal = (table = null) => {
        setCurrentTable(table || { table_no: '', capacity: 2, floor: 'Ground', is_active: true });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentTable(null);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (currentTable.id) {
                await api.put(`/tables/${currentTable.id}`, currentTable);
                toast.success('Table updated successfully');
            } else {
                await api.post('/tables', currentTable);
                toast.success('Table created successfully');
            }
            await fetchTables(); // refetch and reset page to 1
            closeModal();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error saving table');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this table?')) return;
        try {
            await api.delete(`/tables/${id}`);
            toast.success('Table deleted');
            await fetchTables(); // refetch and reset page
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error deleting table');
        }
    };

    // Pagination calculations
    const totalPages = Math.ceil(tables.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedTables = tables.slice(startIndex, startIndex + itemsPerPage);

    const goToPage = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    if (loading) return <div className="p-8 text-slate-500">Loading tables...</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manage Tables</h1>
                    <p className="text-slate-500">
                        {tables.length} table{tables.length !== 1 ? 's' : ''} in total
                    </p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                    <Plus size={20} />
                    <span>Add Table</span>
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold">Table No</th>
                                <th className="px-6 py-4 font-semibold">Floor</th>
                                <th className="px-6 py-4 font-semibold">Capacity</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedTables.map(table => (
                                <tr key={table.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-800">{table.table_no}</td>
                                    <td className="px-6 py-4 text-slate-600">{table.floor}</td>
                                    <td className="px-6 py-4 text-slate-600">{table.capacity} pax</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${table.is_active ? 'bg-success/10 text-success' : 'bg-slate-100 text-slate-500'}`}>
                                            {table.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-3">
                                        <button
                                            onClick={() => openModal(table)}
                                            className="text-blue-500 hover:text-blue-700 transition-colors cursor-pointer"
                                            title="Edit"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(table.id)}
                                            className="text-danger hover:text-red-700 transition-colors cursor-pointer"
                                            title="Delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {tables.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                                        No tables found. Click "Add Table" to create one.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {tables.length > 0 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50/50">
                        <div className="text-sm text-slate-500">
                            Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, tables.length)} of {tables.length}
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`p-2 rounded-lg border border-slate-200 text-slate-600 transition-colors ${
                                    currentPage === 1
                                        ? 'opacity-40 cursor-not-allowed'
                                        : 'hover:bg-slate-100 cursor-pointer'
                                }`}
                            >
                                <ChevronLeft size={16} />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => goToPage(page)}
                                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                        currentPage === page
                                            ? 'bg-primary text-white shadow-sm shadow-primary/20'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                            <button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={`p-2 rounded-lg border border-slate-200 text-slate-600 transition-colors ${
                                    currentPage === totalPages
                                        ? 'opacity-40 cursor-not-allowed'
                                        : 'hover:bg-slate-100 cursor-pointer'
                                }`}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal (unchanged) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800">
                                {currentTable.id ? 'Edit Table' : 'Add New Table'}
                            </h3>
                            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Table Number</label>
                                <input
                                    type="text"
                                    required
                                    value={currentTable.table_no}
                                    onChange={e => setCurrentTable({ ...currentTable, table_no: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                    placeholder="e.g. T-01"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Floor / Area</label>
                                <input
                                    type="text"
                                    required
                                    value={currentTable.floor}
                                    onChange={e => setCurrentTable({ ...currentTable, floor: e.target.value })}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                    placeholder="e.g. Ground Floor, Balcony"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={currentTable.capacity}
                                    onChange={e => setCurrentTable({ ...currentTable, capacity: parseInt(e.target.value) })}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={currentTable.is_active}
                                    onChange={e => setCurrentTable({ ...currentTable, is_active: e.target.checked })}
                                    className="w-5 h-5 text-primary border-slate-300 rounded focus:ring-primary cursor-pointer"
                                />
                                <label htmlFor="isActive" className="text-sm font-medium text-slate-700 cursor-pointer">
                                    Table is active and available for use
                                </label>
                            </div>

                            <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-5 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium shadow-sm transition-colors cursor-pointer"
                                >
                                    {currentTable.id ? 'Save Changes' : 'Create Table'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}