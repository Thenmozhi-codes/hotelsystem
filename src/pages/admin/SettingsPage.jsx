import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Save, Printer, Building2, Store } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('restaurant'); // restaurant, printers
  
  // Settings State
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  // Printer State
  const [printers, setPrinters] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'restaurant') {
        const res = await api.get('/settings');
        setSettings(res.data.data);
      } else if (activeTab === 'printers') {
        const [printRes, catRes] = await Promise.all([
          api.get('/printers'),
          api.get('/categories/active')
        ]);
        setPrinters(printRes.data.data);
        setCategories(catRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching settings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      await api.put('/settings', { settings });
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving settings');
    }
  };

  const testPrinter = async (printerId) => {
    try {
      const res = await api.post('/printers/test', { printer_id: printerId });
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send test print');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">System Settings</h1>
        <p className="text-slate-500">Manage restaurant profile, printing, and tax configurations</p>
      </div>

      <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl w-max">
        <button
          onClick={() => setActiveTab('restaurant')}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'restaurant' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Building2 size={18} /> Restaurant Profile
        </button>
        <button
          onClick={() => setActiveTab('printers')}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'printers' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Printer size={18} /> Printers & Devices
        </button>
      </div>

      {activeTab === 'restaurant' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50">
            <Store className="text-primary" size={24} />
            <h3 className="text-lg font-bold text-slate-800">Restaurant Information</h3>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Restaurant Name</label>
              <input 
                type="text" 
                value={settings.restaurant_name || ''} 
                onChange={e => handleSettingChange('restaurant_name', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GSTIN Number</label>
              <input 
                type="text" 
                value={settings.restaurant_gstin || ''} 
                onChange={e => handleSettingChange('restaurant_gstin', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 uppercase" 
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
              <textarea 
                value={settings.restaurant_address || ''} 
                onChange={e => handleSettingChange('restaurant_address', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2" rows="2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <input 
                type="text" 
                value={settings.restaurant_phone || ''} 
                onChange={e => handleSettingChange('restaurant_phone', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency Symbol</label>
              <input 
                type="text" 
                value={settings.currency_symbol || '₹'} 
                onChange={e => handleSettingChange('currency_symbol', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2" 
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Footer Message</label>
              <input 
                type="text" 
                value={settings.invoice_footer || ''} 
                onChange={e => handleSettingChange('invoice_footer', e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-4 py-2" 
                placeholder="Thank you! Visit again."
              />
            </div>
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button 
              onClick={saveSettings}
              className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2"
            >
              <Save size={18} /> Save Configurations
            </button>
          </div>
        </div>
      )}

      {activeTab === 'printers' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-3">
                <Printer className="text-primary" size={24} />
                <h3 className="text-lg font-bold text-slate-800">Network Printers</h3>
              </div>
              <button className="text-primary font-medium hover:text-primary-hover text-sm">
                + Add Printer
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-600">
                    <th className="px-6 py-3 font-medium">Printer Name</th>
                    <th className="px-6 py-3 font-medium">IP Address</th>
                    <th className="px-6 py-3 font-medium">Type</th>
                    <th className="px-6 py-3 font-medium">Categories</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {printers.map(printer => (
                    <tr key={printer.id}>
                      <td className="px-6 py-4 font-medium">{printer.name}</td>
                      <td className="px-6 py-4 font-mono text-sm">{printer.ip_address}:{printer.port}</td>
                      <td className="px-6 py-4 capitalize">{printer.printer_type}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {printer.categories?.map(c => (
                            <span key={c.id} className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                              {c.name}
                            </span>
                          ))}
                          {(!printer.categories || printer.categories.length === 0) && <span className="text-xs text-slate-400">All / None</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${printer.is_active ? 'bg-success/10 text-success' : 'bg-slate-100 text-slate-500'}`}>
                          {printer.is_active ? 'Online' : 'Offline'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <button 
                          onClick={() => testPrinter(printer.id)}
                          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Test Print
                        </button>
                      </td>
                    </tr>
                  ))}
                  {printers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                        No printers configured.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
