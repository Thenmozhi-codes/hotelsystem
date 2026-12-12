import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Button from '../../../shared/ui/Button';
import Spinner from '../../../shared/ui/Spinner';
import { apiErrorMessage } from '../../../shared/lib/errors';
import { fetchSettings, putSettings } from '../../settings/api';
import PageHeader from '../components/PageHeader';

// Only these keys are sent, so the order / invoice counters kept in the same settings table are never overwritten.
const DEFAULTS = { time_format: '12h', date_format: 'dd MMM yyyy', show_item_images: '1', kitchen_sound: '1' };

const segment = (on) => `h-[var(--tap)] min-w-20 cursor-pointer rounded-xl border px-5 text-base font-semibold transition-colors ${on ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'}`;

function Row({ title, hint, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="text-base text-slate-500">{hint}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">{children}</div>
    </div>
  );
}

function Form({ saved }) {
  const queryClient = useQueryClient();
  const initial = Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, saved[k] ?? DEFAULTS[k]]));
  const [form, setForm] = useState(initial);
  const save = useMutation({
    mutationFn: () => putSettings(form),
    onSuccess: () => toast.success('Display settings saved'),
    onError: (err) => toast.error(apiErrorMessage(err, 'Could not save display settings')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });
  const dirty = Object.keys(DEFAULTS).some((k) => form[k] !== initial[k]);
  const pick = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const choice = (k, options) => options.map(([v, label]) => (
    <button key={v} type="button" aria-pressed={form[k] === v} onClick={() => pick(k, v)} className={segment(form[k] === v)}>{label}</button>
  ));
  const onOff = (k) => choice(k, [['1', 'On'], ['0', 'Off']]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white">
        <Row title="Time format" hint="How clocks and order times are shown.">{choice('time_format', [['12h', '12-hour'], ['24h', '24-hour']])}</Row>
        <Row title="Date format" hint="How dates are shown on bills and reports.">{choice('date_format', [['dd MMM yyyy', '10 Dec 2026'], ['dd/MM/yyyy', '10/12/2026']])}</Row>
        <Row title="Item photos on the menu" hint="Show dish photos on the order screens.">{onOff('show_item_images')}</Row>
        <Row title="Kitchen sound alerts" hint="Play a sound when a new ticket reaches the kitchen.">{onOff('kitchen_sound')}</Row>
      </div>
      <div className="flex justify-end">
        <Button loading={save.isPending} disabled={!dirty} onClick={() => save.mutate()}>Save changes</Button>
      </div>
    </div>
  );
}

export default function DisplaySettingPage() {
  const q = useQuery({ queryKey: ['settings', 'list'], queryFn: fetchSettings });
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title="Display setting" description="How the app shows times, dates and photos." />
      {q.isPending ? <Spinner /> : q.isError ? <p className="py-12 text-center text-slate-600">Couldn't load settings.</p> : <Form saved={q.data} />}
    </div>
  );
}
