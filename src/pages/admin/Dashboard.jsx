import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { 
  TrendingUp, 
  Users, 
  ReceiptText, 
  ChefHat,
  IndianRupee
} from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/reports/dashboard-stats');
      setStats(res.data.data);
    } catch (error) {
      console.error('Error fetching stats', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  const statCards = [
    { 
      title: "Today's Sales", 
      value: `₹${stats?.todaySales?.toFixed(2) || '0.00'}`, 
      icon: <IndianRupee size={24} className="text-emerald-500" />,
      bg: "bg-emerald-500/10"
    },
    { 
      title: "Invoices Generated", 
      value: stats?.invoiceCount || 0, 
      icon: <ReceiptText size={24} className="text-blue-500" />,
      bg: "bg-blue-500/10"
    },
    { 
      title: "Active Orders", 
      value: stats?.activeOrders || 0, 
      icon: <TrendingUp size={24} className="text-amber-500" />,
      bg: "bg-amber-500/10"
    },
    { 
      title: "Pending KOTs", 
      value: stats?.pendingKots || 0, 
      icon: <ChefHat size={24} className="text-purple-500" />,
      bg: "bg-purple-500/10"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
          <p className="text-slate-500">Live statistics for today ({format(new Date(), 'MMM dd, yyyy')})</p>
        </div>
        <button 
          onClick={fetchStats}
          className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
        >
          Refresh Data
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{card.title}</p>
                <h3 className="text-2xl font-bold text-slate-800">{card.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${card.bg}`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Tables Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[400px]">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Hourly Sales Trend</h3>
          <div className="flex items-center justify-center h-[300px] text-slate-400 border-2 border-dashed border-slate-100 rounded-xl">
            [Chart Component Placeholder]
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Tax Breakdown (Today)</h3>
          <div className="space-y-4">
            {stats?.salesSplit?.map((split, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                <span className="font-medium text-slate-600 uppercase">{split.invoice_type === 'gst' ? 'GST Sales' : 'Non-GST Sales'}</span>
                <span className="font-bold text-slate-800">₹{parseFloat(split.total).toFixed(2)}</span>
              </div>
            ))}
            {!stats?.salesSplit?.length && (
              <p className="text-center text-slate-500 py-4">No sales data yet today.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
