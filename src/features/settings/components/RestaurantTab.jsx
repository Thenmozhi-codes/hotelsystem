import { useState } from 'react';
import { Save, Store } from 'lucide-react';
import { toast } from 'sonner';
import Spinner from '../../../shared/ui/Spinner';
import { useSaveSettings, useSettings } from '../hooks';
import { hasEmptyValue, isSameSettings, settingsToForm, toSettingsPayload } from '../utils';

const inputClass = 'w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1';

function RestaurantForm({ settings }) {
  const [form, setForm] = useState(() => settingsToForm(settings));
  const save = useSaveSettings();
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const payload = toSettingsPayload(form);
  const dirty = !isSameSettings(payload, toSettingsPayload(settingsToForm(settings)));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    // The server rejects empty values, so say it here instead of failing after the request.
    if (hasEmptyValue(payload)) {
      toast.error('All fields are required');
      return;
    }
    save.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50">
        <Store className="text-primary" size={24} />
        <h3 className="text-lg font-bold text-slate-800">Restaurant Information</h3>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Restaurant Name</label>
          <input type="text" required value={form.restaurant_name} onChange={set('restaurant_name')} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>GSTIN Number</label>
          <input type="text" required value={form.restaurant_gstin} onChange={set('restaurant_gstin')} className={`${inputClass} uppercase`} />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>Address</label>
          <textarea required rows="2" value={form.restaurant_address} onChange={set('restaurant_address')} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Phone Number</label>
          <input type="text" required value={form.restaurant_phone} onChange={set('restaurant_phone')} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Currency Symbol</label>
          <input type="text" required value={form.currency_symbol} onChange={set('currency_symbol')} className={inputClass} />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>Invoice Footer Message</label>
          <input
            type="text"
            required
            value={form.invoice_footer}
            onChange={set('invoice_footer')}
            className={inputClass}
            placeholder="Thank you! Visit again."
          />
        </div>
      </div>

      <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
        <button
          type="submit"
          disabled={save.isPending || !dirty}
          className="bg-accent text-slate-900 active:brightness-95 h-[var(--tap-lg)] px-8 rounded-xl text-base font-semibold flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Save size={18} /> {save.isPending ? 'Saving...' : 'Save Configurations'}
        </button>
      </div>
    </form>
  );
}

export default function RestaurantTab() {
  const settingsQ = useSettings();

  if (settingsQ.isPending) return <Spinner />;

  if (settingsQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load settings.{' '}
        <button onClick={() => settingsQ.refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  return <RestaurantForm settings={settingsQ.data} />;
}
