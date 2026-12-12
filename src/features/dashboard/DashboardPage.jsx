import { Link } from 'react-router-dom';
import { ChefHat, TrendingUp } from 'lucide-react';
import Spinner from '../../shared/ui/Spinner';
import StatCard, { HeroStat } from './components/StatCard';
import { TableStatus } from './components/Banner';
import { useDashboardStats, useHourlySales } from './hooks';

export default function DashboardPage() {
  const statsQ = useDashboardStats();
  const hourlyQ = useHourlySales();

  if (statsQ.isPending) return <div className="h-64"><Spinner /></div>;

  if (statsQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load the dashboard.{' '}
        <button onClick={() => statsQ.refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  const stats = statsQ.data;
  const pendingKots = Number(stats.pendingKots || 0);
  // Quiet by default: a number only turns amber / red when the kitchen is backing up. Change these two to taste.
  const KOT_WARN = 5;
  const KOT_ALERT = 10;
  const kotAttention = pendingKots >= KOT_ALERT ? 'alert' : pendingKots >= KOT_WARN ? 'warn' : 'none';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <HeroStat
          title="Today's sales"
          value={`₹${Number(stats.todaySales || 0).toLocaleString('en-IN')}`}
          caption={`${stats.invoiceCount || 0} invoices so far`}
        >
          <div className="flex flex-wrap gap-2">
            {[['/admin/menu', 'Manage menu'], ['/admin/tables', 'Manage tables'], ['/admin/reports', 'View reports']].map(([to, label]) => (
              <Link key={to} to={to} className="flex h-11 items-center rounded-xl bg-white/10 px-4 text-sm font-semibold text-white transition-[background-color,transform] active:scale-95 active:bg-white/20">{label}</Link>
            ))}
          </div>
        </HeroStat>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <StatCard title="Active orders" value={stats.activeOrders || 0} icon={TrendingUp} />
          <StatCard
            title="Waiting in kitchen"
            value={pendingKots}
            icon={ChefHat}
            attention={kotAttention}
            note={kotAttention === 'none' ? '' : 'Kitchen is getting busy'}
          />
        </div>
      </div>

      <TableStatus />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[400px]">
          <div className="mb-5 flex items-start justify-between"><div><h3 className="text-lg font-bold text-slate-800">Hourly Sales Trend</h3><p className="text-sm text-slate-500">Today's invoice sales by hour</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Today</span></div>
          {hourlyQ.isPending ? <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">Loading sales trend…</div> : hourlyQ.isError ? <div className="flex h-[280px] flex-col items-center justify-center gap-3 text-sm text-slate-500">Couldn't load hourly sales.<button onClick={() => hourlyQ.refetch()} className="font-semibold text-primary underline">Retry</button></div> : <HourlySalesChart rows={hourlyQ.data || []} />}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Tax Breakdown (Today)</h3>
          <div className="space-y-4">
            {stats.salesSplit?.map((split) => (
              <div key={split.invoice_type} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-medium text-slate-600 uppercase">{split.invoice_type === 'gst' ? 'GST Sales' : 'Non-GST Sales'}</span>
                <span className="font-bold text-slate-800">₹{parseFloat(split.total).toFixed(2)}</span>
              </div>
            ))}
            {!stats.salesSplit?.length && <p className="text-center text-slate-500 py-4">No sales data yet today.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function HourlySalesChart({ rows }) {
  const values = Array.from({ length: 24 }, (_, hour) => {
    const found = rows.find((row) => Number(row.hour) === hour);
    return { hour, sales: Number(found?.total_sales || 0) };
  });
  const max = Math.max(1, ...values.map((item) => item.sales));
  const width = 720, height = 250, left = 48, right = 12, top = 12, bottom = 34;
  const x = (i) => left + (i / 23) * (width - left - right);
  const y = (v) => top + (1 - v / max) * (height - top - bottom);
  const points = values.map((item, i) => `${x(i)},${y(item.sales)}`).join(' ');
  const area = `${x(0)},${height-bottom} ${points} ${x(23)},${height-bottom}`;
  return <div className="w-full">
    <div className="mb-2 flex items-center justify-between text-xs text-slate-400"><span>Sales amount (₹)</span><span>Peak: ₹{max.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span></div>
    <div className="w-full overflow-hidden"><svg viewBox={`0 0 ${width} ${height}`} className="h-[280px] w-full" role="img" aria-label="Hourly sales line chart">
      {[0, .25, .5, .75, 1].map((ratio) => <g key={ratio}><line x1={left} x2={width-right} y1={y(max*ratio)} y2={y(max*ratio)} className="stroke-slate-200" strokeDasharray="4 5"/><text x={left-8} y={y(max*ratio)+4} textAnchor="end" className="fill-slate-400" fontSize="10">{Math.round(max*ratio).toLocaleString('en-IN')}</text></g>)}
      <polygon points={area} fill="currentColor" className="text-primary" opacity=".10"/>
      <polyline points={points} fill="none" stroke="currentColor" className="text-primary" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      {values.map((item,i)=>item.sales>0?<circle key={i} cx={x(i)} cy={y(item.sales)} r="3.5" fill="currentColor" className="text-primary"/>:null)}
      {[0,4,8,12,16,20,23].map((hour)=><text key={hour} x={x(hour)} y={height-8} textAnchor="middle" className="fill-slate-400" fontSize="11">{String(hour).padStart(2,'0')}:00</text>)}
    </svg></div>
    {!rows.length && <p className="text-center text-sm text-slate-400">No sales recorded yet today.</p>}
  </div>;
}
