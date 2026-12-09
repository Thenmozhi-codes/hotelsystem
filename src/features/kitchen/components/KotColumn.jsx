import { ChefHat } from 'lucide-react';
import KotCard from './KotCard';

export default function KotColumn({ column, kots, ...rest }) {
  const oldestFirst = [...kots].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  return (
    <section className={`flex min-h-0 flex-col rounded-3xl border-t-4 bg-white/5 p-3 ${column.accent}`}>
      <h2 className="mb-3 flex shrink-0 items-center gap-2.5 px-1 text-xl font-extrabold text-white">
        <span className={`h-3.5 w-3.5 rounded-full ${column.dot}`} />
        {column.title}
        <span className={`ml-auto flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-base font-extrabold tabular-nums ${column.count}`}>{kots.length}</span>
      </h2>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
        {oldestFirst.map((kot) => <KotCard key={kot.id} kot={kot} columnStatus={column.status} {...rest} />)}
        {kots.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-slate-400">
            <ChefHat size={44} className="opacity-40" />
            <p className="text-base font-semibold">{column.empty}</p>
          </div>
        )}
      </div>
    </section>
  );
}
