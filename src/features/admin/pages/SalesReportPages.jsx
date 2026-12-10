import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Search } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Spinner from '../../../shared/ui/Spinner';
import { fetchCategorySales, fetchDailySales } from '../../reports/api';
import { fetchItemSales } from '../api';
import AdminTable from '../components/AdminTable';
import PageHeader from '../components/PageHeader';
import RangeBar, { StatCards } from '../components/RangeBar';
import { dateLabel, downloadCsv, money, num, useDateRange } from '../dateRange';

// Reports are heavy: keep them cached for a minute and do not refetch on every focus.
const opts = { staleTime: 60_000, refetchOnWindowFocus: false, retry: (n, e) => e?.response?.status !== 429 && n < 1 };

function ReportShell({ title, r, q, onCsv, children }) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} description={`${dateLabel(r.range[0])} to ${dateLabel(r.range[1])}`}>
        <Button variant="secondary" icon={<Download size={18} />} disabled={!q.data?.length} onClick={onCsv}>Download CSV</Button>
      </PageHeader>
      <RangeBar r={r} />
      {q.isPending ? <Spinner /> : q.isError ? (
        <p className="py-12 text-center text-slate-600">Couldn't load this report. <button type="button" onClick={() => q.refetch()} className="font-bold text-primary underline">Retry</button></p>
      ) : children}
    </div>
  );
}

export function DatewiseReportPage() {
  const r = useDateRange('month');
  const q = useQuery({ ...opts, queryKey: ['reports', 'daily', r.filters], queryFn: () => fetchDailySales(r.filters) });
  const rows = q.data ?? [];
  const sum = (k) => rows.reduce((t, x) => t + Number(x[k] || 0), 0);
  return (
    <ReportShell title="Datewise report" r={r} q={q}
      onCsv={() => downloadCsv('datewise-report.csv', ['Date', 'Invoices', 'Sales', 'Tax', 'Discount'], rows.map((x) => [x.date.slice(0, 10), x.total_orders, x.total_sales, x.total_tax, x.total_discount]))}>
      <StatCards items={[
        { label: 'Total sales', value: money(sum('total_sales')) },
        { label: 'Invoices', value: num(sum('total_orders')) },
        { label: 'Tax collected', value: money(sum('total_tax')) },
        { label: 'Discount given', value: money(sum('total_discount')) },
      ]} />
      <AdminTable rowKey="date" empty="No sales in this period."
        columns={[
          { key: 'date', label: 'Date', className: 'font-semibold', render: (x) => dateLabel(x.date) },
          { key: 'total_orders', label: 'Invoices', align: 'right', render: (x) => num(x.total_orders) },
          { key: 'total_sales', label: 'Sales', align: 'right', render: (x) => <span className="font-semibold">{money(x.total_sales)}</span> },
          { key: 'total_tax', label: 'Tax', align: 'right', render: (x) => money(x.total_tax) },
          { key: 'total_discount', label: 'Discount', align: 'right', render: (x) => money(x.total_discount) },
        ]}
        rows={rows}
        footer={rows.length > 0 && (
          <tr>
            <td className="px-4 py-3">Total</td>
            <td className="px-4 py-3 text-right tabular-nums">{num(sum('total_orders'))}</td>
            <td className="px-4 py-3 text-right tabular-nums">{money(sum('total_sales'))}</td>
            <td className="px-4 py-3 text-right tabular-nums">{money(sum('total_tax'))}</td>
            <td className="px-4 py-3 text-right tabular-nums">{money(sum('total_discount'))}</td>
          </tr>
        )} />
    </ReportShell>
  );
}

export function DeptReportPage() {
  const r = useDateRange('month');
  const q = useQuery({ ...opts, queryKey: ['reports', 'category', r.filters], queryFn: () => fetchCategorySales(r.filters) });
  const rows = useMemo(() => [...(q.data ?? [])].sort((a, b) => Number(b.quantity_sold) - Number(a.quantity_sold)), [q.data]);
  const totalQty = rows.reduce((t, x) => t + Number(x.quantity_sold || 0), 0);
  const hasAmount = rows.some((x) => x.total_amount != null);
  const totalAmount = rows.reduce((t, x) => t + Number(x.total_amount || 0), 0);
  return (
    <ReportShell title="Department report" r={r} q={q}
      onCsv={() => downloadCsv('department-report.csv', ['Department', 'Items sold', 'Sales'], rows.map((x) => [x.category, x.quantity_sold, x.total_amount ?? '']))}>
      <StatCards items={[
        { label: 'Departments', value: num(rows.length) },
        { label: 'Items sold', value: num(totalQty) },
        ...(hasAmount ? [{ label: 'Sales', value: money(totalAmount) }] : []),
      ]} />
      <AdminTable rowKey="category" empty="No sales in this period."
        columns={[
          { key: 'category', label: 'Department', className: 'font-semibold', render: (x) => x.category || 'Uncategorized' },
          { key: 'quantity_sold', label: 'Items sold', align: 'right', render: (x) => num(x.quantity_sold) },
          ...(hasAmount ? [{ key: 'total_amount', label: 'Sales', align: 'right', render: (x) => <span className="font-semibold">{money(x.total_amount)}</span> }] : []),
          { key: 'share', label: 'Share', render: (x) => {
            const pct = totalQty ? (Number(x.quantity_sold) / totalQty) * 100 : 0;
            return (
              <div className="flex items-center gap-3">
                <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-900" style={{ width: `${Math.max(2, pct)}%` }} /></div>
                <span className="w-10 text-sm tabular-nums text-slate-500">{pct.toFixed(0)}%</span>
              </div>
            );
          } },
        ]}
        rows={rows} />
    </ReportShell>
  );
}

export function ItemReportPage() {
  const r = useDateRange('month');
  const [search, setSearch] = useState('');
  const q = useQuery({ ...opts, queryKey: ['reports', 'item-sales', r.filters], queryFn: () => fetchItemSales(r.filters) });
  const all = useMemo(() => [...(q.data ?? [])].sort((a, b) => Number(b.total_quantity) - Number(a.total_quantity)), [q.data]);
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? all.filter((x) => `${x.item_name} ${x.category ?? ''}`.toLowerCase().includes(term)) : all;
  }, [all, search]);
  return (
    <ReportShell title="Item report" r={r} q={q}
      onCsv={() => downloadCsv('item-report.csv', ['Item', 'Department', 'Quantity', 'Sales'], all.map((x) => [x.item_name, x.category ?? '', x.total_quantity, x.total_amount ?? '']))}>
      <StatCards items={[
        { label: 'Items sold', value: num(all.reduce((t, x) => t + Number(x.total_quantity || 0), 0)) },
        { label: 'Sales', value: money(all.reduce((t, x) => t + Number(x.total_amount || 0), 0)) },
        { label: 'Different items', value: num(all.length) },
      ]} />
      <label className="flex h-11 w-full items-center rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-80">
        <Search size={17} className="mr-2 text-slate-400" aria-hidden="true" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item or department" className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
      </label>
      <AdminTable rowKey="item_name" empty="No sales in this period."
        columns={[
          { key: 'rank', label: '#', className: 'w-12 text-slate-400 tabular-nums', render: (x) => all.indexOf(x) + 1 },
          { key: 'item_name', label: 'Item', className: 'font-semibold' },
          { key: 'category', label: 'Department' },
          { key: 'total_quantity', label: 'Quantity', align: 'right', render: (x) => num(x.total_quantity) },
          { key: 'total_amount', label: 'Sales', align: 'right', render: (x) => <span className="font-semibold">{money(x.total_amount)}</span> },
        ]}
        rows={rows} />
    </ReportShell>
  );
}
