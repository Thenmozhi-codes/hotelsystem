import { useState, useEffect, useMemo } from 'react';
import api from '../../api/axios';
import { getImageUrl } from '../../utils/imageUrl';
import { Plus, Edit2, Trash2, X, Tag, ListFilter, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useSocket } from '../../contexts/SocketContext';

export default function MenuPage() {
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState('items'); // 'items' or 'categories'
  
  // Data State
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // DataTable State
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleStockout = (data) => {
      setMenuItems(prev => prev.map(item =>
        item.id === data.menuItemId ? { ...item, is_available: data.isAvailable } : item
      ));
      toast.info(data.isAvailable ? `${data.itemName} is back in stock` : `${data.itemName} is now out of stock`);
    };
    socket.on('menu:stockout', handleStockout);
    return () => {
      socket.off('menu:stockout', handleStockout);
    };
  }, [socket]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, itemRes] = await Promise.all([
        api.get('/categories'),
        api.get('/menu-items')
      ]);
      setCategories(catRes.data.data);
      setMenuItems(itemRes.data.data);
    } catch (error) {
      console.error('Error fetching menu data:', error);
    } finally {
      setLoading(false);
    }
  };

  // --- Category Handlers ---
  const openCategoryModal = (cat = null) => {
    setCurrentCategory(cat || { name: '', display_order: 0, is_active: true });
    setIsCategoryModalOpen(true);
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (currentCategory.id) {
        await api.put(`/categories/${currentCategory.id}`, currentCategory);
        toast.success('Category updated successfully');
      } else {
        await api.post('/categories', currentCategory);
        toast.success('Category added successfully');
      }
      fetchData();
      setIsCategoryModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving category');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Are you sure? This will fail if there are items in this category.')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting category');
    }
  };

  // --- Item Handlers ---
  const openItemModal = (item = null) => {
    setCurrentItem(item || { 
      category_id: categories[0]?.id || '', item_name: '', item_code: '', 
      description: '', dine_in_price: '', takeaway_price: '', gst_percentage: 5, food_type: 'veg', 
      is_available: true, is_active: true 
    });
    setImageFile(null);
    setImagePreview(item?.image ? getImageUrl(item.image) : null);
    setIsItemModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveItem = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const formData = new FormData();
      Object.keys(currentItem).forEach(key => {
        if (currentItem[key] !== null && currentItem[key] !== undefined) {
          formData.append(key, currentItem[key]);
        }
      });
      if (imageFile) formData.append('image', imageFile);

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (currentItem.id) {
        await api.put(`/menu-items/${currentItem.id}`, formData, config);
        toast.success('Item updated successfully');
      } else {
        await api.post('/menu-items', formData, config);
        toast.success('Item added successfully');
      }
      
      fetchData();
      setIsItemModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving item');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/menu-items/${id}`);
      toast.success('Item deleted successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error deleting item');
    }
  };

  // ── Stock-Out Toggle (with confirmation) ──
  const toggleStockOut = (menuItemId) => {
    if (!socket) {
      toast.error('Socket not connected. Please try again later.');
      return;
    }
    const item = menuItems.find(i => i.id === menuItemId);
    if (!item) return;
    
    const action = item.is_available ? 'mark as out of stock' : 'restore to stock';
    const currentStatus = item.is_available ? 'in stock' : 'out of stock';

    toast.custom((t) => (
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 max-w-sm w-full">
        <p className="text-sm font-medium text-slate-800">
          Are you sure you want to <span className="font-bold">{action}</span> "{item.item_name}"?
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

  // --- Data Table Logic ---
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchTerm('');
    setCategoryFilter('all');
    setCurrentPage(1);
  };

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.item_code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || item.category_id?.toString() === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, categoryFilter]);

  const filteredCategories = useMemo(() => {
    return categories.filter(cat => 
      cat.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [categories, searchTerm]);

  const currentData = activeTab === 'items' ? filteredItems : filteredCategories;
  const totalPages = Math.max(1, Math.ceil(currentData.length / itemsPerPage));
  const paginatedData = currentData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Menu Management</h1>
          <p className="text-slate-500">Manage your categories and menu items</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => openCategoryModal()}
            className="bg-white cursor-pointer border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Add Category</span>
          </button>
          <button
            onClick={() => openItemModal()}
            className="bg-primary cursor-pointer hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Add Item</span>
          </button>
        </div>
      </div>

      {/* Tabs & Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-full sm:w-max overflow-x-auto">
          <button
            onClick={() => handleTabChange('items')}
            className={`flex items-center cursor-pointer justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-all flex-1 sm:flex-none ${activeTab === 'items' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <ListFilter size={18} /> Menu Items
          </button>
          <button
            onClick={() => handleTabChange('categories')}
            className={`flex items-center cursor-pointer justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-all flex-1 sm:flex-none ${activeTab === 'categories' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Tag size={18} /> Categories
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="search" 
              placeholder={activeTab === 'items' ? "Search items by name or code..." : "Search categories..."}
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-primary outline-none text-sm transition-colors"
            />
          </div>
          {activeTab === 'items' && (
            <select 
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-primary transition-colors min-w-[160px]"
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
        {activeTab === 'items' && (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Image / Code</th>
                  <th className="px-6 py-4 font-semibold">Item Name</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Dine-In ₹</th>
                  <th className="px-6 py-4 font-semibold">Take-Away ₹</th>
                  <th className="px-6 py-4 font-semibold">Availability</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedData.length > 0 ? paginatedData.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      {item.image ? (
                        <img src={getImageUrl(item.image)} alt={item.item_name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">IMG</div>
                      )}
                      <span className="font-mono text-sm text-slate-500">{item.item_code}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{item.item_name}</p>
                      <p className="text-xs text-slate-500 capitalize">{item.food_type?.replace('_', ' ') || ''}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{item.category_name || 'Uncategorized'}</td>
                    <td className="px-6 py-4 font-medium">₹{parseFloat(item.dine_in_price).toFixed(2)}</td>
                    <td className="px-6 py-4 font-medium">₹{parseFloat(item.takeaway_price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {/* Toggle Switch */}
                      <button
                        onClick={() => toggleStockOut(item.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                          item.is_available ? 'bg-primary' : 'bg-slate-300'
                        }`}
                        role="switch"
                        aria-checked={item.is_available}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                            item.is_available ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      {/* Optional label */}
                      <span className="ml-2 text-xs font-medium text-slate-500">
                        {item.is_available ? 'Available' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => openItemModal(item)} className="text-blue-500 hover:text-blue-700 cursor-pointer">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => deleteItem(item.id)} className="text-danger hover:text-red-700 cursor-pointer">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                      No menu items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Category Name</th>
                  <th className="px-6 py-4 font-semibold">Display Order</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedData.length > 0 ? paginatedData.map(cat => (
                  <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-800">{cat.name}</td>
                    <td className="px-6 py-4 text-slate-600">{cat.display_order}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cat.is_active ? 'bg-success/10 text-success' : 'bg-slate-100 text-slate-500'}`}>
                        {cat.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => openCategoryModal(cat)} className="text-blue-500 hover:text-blue-700  cursor-pointer">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => deleteCategory(cat.id)} className="text-danger hover:text-red-700  cursor-pointer">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                      No categories found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-800">{currentData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to <span className="font-medium text-slate-800">{Math.min(currentPage * itemsPerPage, currentData.length)}</span> of <span className="font-medium text-slate-800">{currentData.length}</span> results
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 cursor-pointer rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="text-sm font-medium text-slate-700 px-2">
              Page {currentPage} of {totalPages}
            </div>
            <button 
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 cursor-pointer rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Category Modal */}
      {isCategoryModalOpen && currentCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">{currentCategory.id ? 'Edit Category' : 'Add Category'}</h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-slate-400  cursor-pointer hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={saveCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input required type="text" value={currentCategory.name} onChange={e => setCurrentCategory({...currentCategory, name: e.target.value})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Display Order</label>
                <input type="number" min="0" value={currentCategory.display_order} onChange={e => setCurrentCategory({...currentCategory, display_order: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <input type="checkbox" checked={currentCategory.is_active} onChange={e => setCurrentCategory({...currentCategory, is_active: e.target.checked})} className="w-5 h-5" />
                <label className="text-sm font-medium text-slate-700">Active</label>
              </div>
              <div className="pt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} disabled={isSaving} className="px-5 cursor-pointer py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 cursor-pointer py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-2">
                  {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : null}
                  {isSaving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Item Modal */}
      {isItemModalOpen && currentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">{currentItem.id ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              <button onClick={() => setIsItemModalOpen(false)} className="text-slate-400  cursor-pointer hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={saveItem} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Item Code</label>
                  <input required type="text" value={currentItem.item_code} onChange={e => setCurrentItem({...currentItem, item_code: e.target.value})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Item Name</label>
                  <input required type="text" value={currentItem.item_name} onChange={e => setCurrentItem({...currentItem, item_name: e.target.value})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select required value={currentItem.category_id} onChange={e => setCurrentItem({...currentItem, category_id: parseInt(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-4 py-2 bg-white">
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Food Type</label>
                  <select value={currentItem.food_type} onChange={e => setCurrentItem({...currentItem, food_type: e.target.value})} className="w-full border border-slate-300 rounded-lg px-4 py-2 bg-white">
                    <option value="veg">Vegetarian</option>
                    <option value="non_veg">Non-Vegetarian</option>
                    <option value="egg">Contains Egg</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dine-In Price (₹)</label>
                  <input required type="number" step="0.01" min="0" value={currentItem.dine_in_price} onChange={e => {
                    const val = parseFloat(e.target.value);
                    setCurrentItem(prev => ({
                      ...prev,
                      dine_in_price: e.target.value === '' ? '' : val,
                      takeaway_price: (prev.takeaway_price === prev.dine_in_price || prev.takeaway_price === '' || prev.takeaway_price == null) ? (e.target.value === '' ? '' : val) : prev.takeaway_price
                    }));
                  }} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Takeaway Price (₹)</label>
                  <input required type="number" step="0.01" min="0" value={currentItem.takeaway_price} onChange={e => setCurrentItem({...currentItem, takeaway_price: parseFloat(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">GST Percentage</label>
                <input type="number" step="0.01" min="0" value={currentItem.gst_percentage} onChange={e => setCurrentItem({...currentItem, gst_percentage: parseFloat(e.target.value)})} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea value={currentItem.description || ''} onChange={e => setCurrentItem({...currentItem, description: e.target.value})} className="w-full border border-slate-300 rounded-lg px-4 py-2" rows="2"></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Image Upload (Optional)</label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" className="w-16 h-16 rounded-xl object-cover bg-slate-100 shadow-sm border border-slate-200" />
                  )}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="w-full border border-slate-300 rounded-lg px-4 py-2" />
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-6">
                <button type="button" onClick={() => setIsItemModalOpen(false)} disabled={isSaving} className="px-5 cursor-pointer py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 cursor-pointer py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-medium shadow-sm disabled:opacity-50 flex items-center gap-2">
                  {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : null}
                  {isSaving ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
