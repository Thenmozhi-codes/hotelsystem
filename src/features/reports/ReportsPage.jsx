import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Download, IndianRupee, ReceiptText, TrendingUp, RefreshCw } from 'lucide-react';
import { format, subDays, startOfWeek, startOfMonth } from 'date-fns';
import { fetchDailySales, fetchCategorySales, fetchPaymentModes, fetchTopSellingItems } from './api';
import Spinner from '../../shared/ui/Spinner';

const today = () => format(new Date(), 'yyyy-MM-dd');
const iso = (date) => format(date, 'yyyy-MM-dd');
const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function makeRange(preset) {
  const now = new Date();
  if (preset === 'today') return [today(), today()];
  if (preset === 'yesterday') { const d = iso(subDays(now, 1)); return [d, d]; }
  if (preset === 'week') return [iso(startOfWeek(now, { weekStartsOn: 1 })), today()];
  if (preset === 'month') return [iso(startOfMonth(now)), today()];
  return [iso(subDays(now, 29)), today()];
}

function BarList({ rows, labelKey, valueKey, formatter = (v) => Number(v || 0).toLocaleString('en-IN') }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey] || 0)));
  if (!rows.length) return <Empty />;
  return <div className="space-y-4">{rows.map((row, i) => {
    const value = Number(row[valueKey] || 0);
    return <div key={`${row[labelKey]}-${i}`}>
      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
        <span className="truncate font-medium text-slate-700">{row[labelKey] || 'Uncategorized'}</span>
        <span className="shrink-0 font-semibold text-slate-900">{formatter(value)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.max(2, value / max * 100)}%` }} />
      </div>
    </div>;
  })}</div>;
}
function Empty() { return <div className="py-10 text-center text-sm text-slate-400">No data available for this period.</div>; }

function downloadCsv(rows) {
  const headers = ['Date', 'Orders', 'Sales', 'Tax', 'Discount'];
  const csv = [headers, ...rows.map((r) => [format(new Date(r.date), 'yyyy-MM-dd'), r.total_orders, r.total_sales, r.total_tax, r.total_discount])]
    .map((row) => row.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'daily-sales-report.csv'; a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [preset, setPreset] = useState('month');
  const [range, setRange] = useState(() => makeRange('month'));
  const filters = useMemo(() => ({ startDate: range[0], endDate: range[1] }), [range]);
  // Reports are relatively expensive and load several endpoints together.
  // Keep their cache warm, avoid focus-triggered duplicate requests, and do
  // not retry 429 responses (which would consume the shared rate limit again).
  const reportQueryOptions = {
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: (failureCount, error) => {
      const status = error?.response?.status;
      return status !== 429 && failureCount < 1;
    },
  };
  const daily = useQuery({ ...reportQueryOptions, queryKey: ['reports', 'daily', filters], queryFn: () => fetchDailySales(filters) });
  const category = useQuery({ ...reportQueryOptions, queryKey: ['reports', 'category', filters], queryFn: () => fetchCategorySales(filters) });
  const payments = useQuery({ ...reportQueryOptions, queryKey: ['reports', 'payments', filters], queryFn: () => fetchPaymentModes(filters) });
  const top = useQuery({ ...reportQueryOptions, queryKey: ['reports', 'top-items'], queryFn: fetchTopSellingItems });
  const rows = daily.data || [];
  const totalSales = rows.reduce((sum, r) => sum + Number(r.total_sales || 0), 0);
  const totalOrders = rows.reduce((sum, r) => sum + Number(r.total_orders || 0), 0);
  const totalTax = rows.reduce((sum, r) => sum + Number(r.total_tax || 0), 0);
  const isLoading = daily.isPending || category.isPending || payments.isPending || top.isPending;
  const hasError = daily.isError || category.isError || payments.isError || top.isError;

  const choosePreset = (value) => { setPreset(value); setRange(makeRange(value)); };
  const refresh = () => [daily.refetch(), category.refetch(), payments.refetch(), top.refetch()];
  const presets = [['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['month', 'This month'], ['custom', 'Custom']];

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-primary">Business insights</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Sales Reports</h1><p className="mt-1 text-sm text-slate-500">Track sales performance, categories and payment collections.</p></div>
      <button onClick={refresh} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><RefreshCw size={16}/> Refresh</button>
    </div>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">{presets.map(([key, label]) => <button key={key} onClick={() => choosePreset(key)} className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${preset === key ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{label}</button>)}</div>
        <div className="flex flex-wrap items-center gap-2 text-sm"><CalendarDays size={17} className="text-slate-400"/><label className="text-slate-500">From</label><input type="date" value={range[0]} max={range[1]} onChange={(e) => { setPreset('custom'); setRange([e.target.value, range[1]]); }} className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700"/><label className="text-slate-500">To</label><input type="date" value={range[1]} min={range[0]} max={today()} onChange={(e) => { setPreset('custom'); setRange([range[0], e.target.value]); }} className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700"/></div>
      </div>
    </section>

    {hasError && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">Some report data could not be loaded. Check your access permissions or connection, then refresh.</div>}
    {isLoading ? <div className="flex h-64 items-center justify-center"><Spinner/></div> : <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[{label:'Total sales',value:money(totalSales),icon:<IndianRupee/>,tone:'text-emerald-600 bg-emerald-50'},{label:'Invoices',value:totalOrders.toLocaleString('en-IN'),icon:<ReceiptText/>,tone:'text-blue-600 bg-blue-50'},{label:'Tax collected',value:money(totalTax),icon:<TrendingUp/>,tone:'text-violet-600 bg-violet-50'}].map((card)=><div key={card.label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.tone}`}>{card.icon}</div><div><p className="text-sm text-slate-500">{card.label}</p><p className="mt-1 text-xl font-bold text-slate-900">{card.value}</p></div></div>)}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900">Daily sales</h2><p className="text-xs text-slate-500">Sales and invoice summary by date</p></div><button onClick={() => downloadCsv(rows)} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"><Download size={15}/> Export CSV</button></div>
          {!rows.length ? <Empty/> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400"><th className="pb-3">Date</th><th className="pb-3 text-right">Invoices</th><th className="pb-3 text-right">Sales</th><th className="pb-3 text-right">Tax</th><th className="pb-3 text-right">Discount</th></tr></thead><tbody>{rows.map((r,i)=><tr key={`${r.date}-${i}`} className="border-b border-slate-50 last:border-0"><td className="py-3 font-medium text-slate-700">{format(new Date(r.date), 'dd MMM yyyy')}</td><td className="py-3 text-right text-slate-600">{Number(r.total_orders || 0)}</td><td className="py-3 text-right font-semibold text-slate-900">{money(r.total_sales)}</td><td className="py-3 text-right text-slate-600">{money(r.total_tax)}</td><td className="py-3 text-right text-slate-600">{money(r.total_discount)}</td></tr>)}</tbody></table></div>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2"><h2 className="font-bold text-slate-900">Payment modes</h2><p className="mb-5 text-xs text-slate-500">Collection split for selected dates</p><BarList rows={payments.data || []} labelKey="payment_mode" valueKey="total_amount" formatter={money}/></section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-900">Category-wise sales</h2><p className="mb-5 text-xs text-slate-500">Quantity sold by menu category</p><BarList rows={category.data || []} labelKey="category" valueKey="quantity_sold" formatter={(v)=>`${v.toLocaleString('en-IN')} items`}/></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-900">Top selling items</h2><p className="mb-5 text-xs text-slate-500">Most ordered items today</p><BarList rows={top.data || []} labelKey="item_name" valueKey="total_quantity" formatter={(v)=>`${v.toLocaleString('en-IN')} sold`}/></section>
      </div>
      <p className="text-xs text-slate-400">Report period: {format(new Date(`${range[0]}T00:00:00`), 'dd MMM yyyy')} – {format(new Date(`${range[1]}T00:00:00`), 'dd MMM yyyy')}. Top-selling items are returned by the existing API for today.</p>
    </>}
  </div>;
}
