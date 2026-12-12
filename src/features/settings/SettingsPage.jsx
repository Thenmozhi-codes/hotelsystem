import { useState } from 'react';
import { Building2, Printer } from 'lucide-react';
import PrintersTab from './components/PrintersTab';
import RestaurantTab from './components/RestaurantTab';

const tabClass = (active) =>
  `flex h-[var(--tap)] items-center gap-2 px-6 rounded-lg text-base font-semibold transition-all ${active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 active:text-slate-800'}`;

/** `only` ('restaurant' | 'printers') shows just that part, without the tab switcher. */
export default function SettingsPage({ only = null }) {
  const [tabState, setActiveTab] = useState('restaurant'); // restaurant | printers
  const activeTab = only ?? tabState;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] font-semibold text-slate-900">{only === 'printers' ? 'Register printer' : only === 'restaurant' ? 'Restaurant details' : 'System Settings'}</h1>
        <p className="text-base text-slate-500">{only === 'printers' ? 'Add and test the printers used for bills and kitchen tickets' : only === 'restaurant' ? 'Name, address, GSTIN and the invoice footer' : 'Manage restaurant profile, printing, and tax configurations'}</p>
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
