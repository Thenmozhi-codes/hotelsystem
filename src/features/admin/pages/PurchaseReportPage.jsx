import { useMemo } from 'react';
import { Download } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Spinner from '../../../shared/ui/Spinner';
import AdminTable from '../components/AdminTable';
import PageHeader from '../components/PageHeader';
import RangeBar, { StatCards } from '../components/RangeBar';
import { dateLabel, downloadCsv, inRange, money, num, useDateRange } from '../dateRange';
import { useRows } from '../hooks';

const group = (list, keyOf) => list.reduce((m, r) => { const k = keyOf(r); (m[k] ||= []).push(r); return m; }, {});

export default function PurchaseReportPage() {
  const r = useDateRange('month');
  const bills = useRows('purchases');
  const returns = useRows('purchase-returns');

  const data = useMemo(() => {
    const b = (bills.data ?? []).filter((x) => inRange(x.bill_date, r.range));
    const ret = (returns.data ?? []).filter((x) => inRange(x.return_date, r.range));
    const purchased = b.reduce((t, x) => t + x.total, 0);
    const returned = ret.reduce((t, x) => t + x.amount, 0);
    const unpaid = b.filter((x) => x.status !== 'paid').reduce((t, x) => t + x.total, 0);

    const bySupplier = Object.entries(group(b, (x) => x.supplier_name)).map(([name, list]) => {
      const rt = ret.filter((x) => x.supplier_name === name).reduce((t, x) => t + x.amount, 0);
      const total = list.reduce((t, x) => t + x.total, 0);
      return { name, bills: list.length, purchased: total, returned: rt, net: total - rt };
    }).sort((x, y) => y.net - x.net);

    const lines = b.flatMap((x) => x.items);
    const byItem = Object.entries(group(lines, (l) => l.item_name)).map(([name, list]) => ({
      name, qty: list.reduce((t, l) => t + Number(l.qty), 0), amount: list.reduce((t, l) => t + l.amount, 0),
    })).sort((x, y) => y.amount - x.amount);

    return { bills: b.length, purchased, returned, unpaid, bySupplier, byItem };
  }, [bills.data, returns.data, r.range]);

  if (bills.isPending || returns.isPending) return <Spinner />;

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase report" description={`${dateLabel(r.range[0])} to ${dateLabel(r.range[1])}`}>
        <Button variant="secondary" icon={<Download size={18} />} disabled={!data.bySupplier.length}
          onClick={() => downloadCsv('purchase-report.csv', ['Supplier', 'Bills', 'Purchased', 'Returned', 'Net'], data.bySupplier.map((s) => [s.name, s.bills, s.purchased, s.returned, s.net]))}>
          Download CSV
        </Button>
      </PageHeader>
      <RangeBar r={r} />
      <StatCards items={[
        { label: 'Purchased', value: money(data.purchased) },
        { label: 'Returned', value: money(data.returned) },
        { label: 'Net purchase', value: money(data.purchased - data.returned) },
        { label: 'Unpaid bills', value: money(data.unpaid) },
      ]} />
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">By supplier</h2>
          <AdminTable rowKey="name" empty="No purchases in this period."
            columns={[
              { key: 'name', label: 'Supplier', className: 'font-semibold' },
              { key: 'bills', label: 'Bills', align: 'right' },
              { key: 'purchased', label: 'Purchased', align: 'right', render: (s) => money(s.purchased) },
              { key: 'returned', label: 'Returned', align: 'right', render: (s) => money(s.returned) },
              { key: 'net', label: 'Net', align: 'right', render: (s) => <span className="font-semibold">{money(s.net)}</span> },
            ]}
            rows={data.bySupplier} />
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">By item</h2>
          <AdminTable rowKey="name" empty="No purchases in this period."
            columns={[
              { key: 'name', label: 'Item', className: 'font-semibold' },
              { key: 'qty', label: 'Quantity', align: 'right', render: (i) => num(i.qty) },
              { key: 'amount', label: 'Amount', align: 'right', render: (i) => <span className="font-semibold">{money(i.amount)}</span> },
            ]}
            rows={data.byItem} />
        </section>
      </div>
    </div>
  );
}
