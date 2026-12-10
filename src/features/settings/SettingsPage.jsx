import { useState } from 'react';
import { Building2, Printer } from 'lucide-react';
import PrintersTab from './components/PrintersTab';
import RestaurantTab from './components/RestaurantTab';

const tabClass = (active) =>
  `flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-all ${active ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;

/** `only` ('restaurant' | 'printers') shows just that part, without the tab switcher. */
export default function SettingsPage({ only = null }) {
  const [tabState, setActiveTab] = useState('restaurant'); // restaurant | printers
  const activeTab = only ?? tabState;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{only === 'printers' ? 'Register printer' : only === 'restaurant' ? 'Restaurant details' : 'System Settings'}</h1>
        <p className="text-slate-500">{only === 'printers' ? 'Add and test the printers used for bills and kitchen tickets' : only === 'restaurant' ? 'Name, address, GSTIN and the invoice footer' : 'Manage restaurant profile, printing, and tax configurations'}</p>
      </div>

      {!only && <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl w-max">
        <button onClick={() => setActiveTab('restaurant')} className={tabClass(activeTab === 'restaurant')}>
          <Building2 size={18} /> Restaurant Profile
        </button>
        <button onClick={() => setActiveTab('printers')} className={tabClass(activeTab === 'printers')}>
          <Printer size={18} /> Printers & Devices
        </button>
      </div>}

      {activeTab === 'restaurant' && <RestaurantTab />}
      {activeTab === 'printers' && <PrintersTab />}
    </div>
  );
}
