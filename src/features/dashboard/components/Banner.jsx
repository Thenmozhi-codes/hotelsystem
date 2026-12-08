import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import burger from '../../../assets/login/burger.webp';
import { fetchTables } from '../../tables/api';

export function Banner() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-orange-900 p-8 text-white shadow-xl">
      <h1 className="text-3xl">Today at your restaurant</h1>
      <p className="mt-1 text-orange-100">Check sales, tables and the menu from one place.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {[['/admin/menu', 'Manage menu'], ['/admin/tables', 'Manage tables'], ['/admin/reports', 'View reports']].map(([to, label]) => (
          <Link key={to} to={to} className="rounded-full bg-white px-5 py-2 text-sm font-bold text-orange-700 hover:bg-orange-100">{label}</Link>
        ))}
      </div>
      <img src={burger} alt="" className="pointer-events-none absolute -bottom-8 right-6 hidden h-56 rotate-6 drop-shadow-2xl md:block" />
    </div>
  );
}

export function TableStatus() {
  const { data = [] } = useQuery({ queryKey: ['dashboard-tables'], queryFn: fetchTables });
  const busy = data.filter((t) => t.status === 'occupied').length;
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold">Tables right now</h3>
      <p className="text-sm text-slate-500">{busy} occupied of {data.length}</p>
      <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-8">
        {data.map((t) => (
          <div key={t.id} className={`rounded-2xl py-4 text-center font-bold ${t.status === 'occupied' ? 'bg-primary text-white' : 'bg-success/10 text-success'}`}>{t.table_no}</div>
        ))}
      </div>
    </div>
  );
}
