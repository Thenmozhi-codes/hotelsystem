import { ChefHat } from 'lucide-react';
import KotCard from './KotCard';

/** One stage of the kitchen: its tickets, oldest first. Colour is only the small dot next to the title. */
export default function KotColumn({ column, kots, ...rest }) {
  const oldestFirst = [...kots].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  return (
    <section aria-label={column.title} className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3">
      <h2 className="mb-3 flex shrink-0 items-center gap-2.5 px-1 text-lg font-semibold text-slate-900">
        <span className={`h-2.5 w-2.5 rounded-full ${column.dot}`} aria-hidden="true" />
        {column.title}
        <span className="ml-auto flex h-7 min-w-7 items-center justify-center rounded-full bg-white px-2 text-sm font-semibold tabular-nums text-slate-700 ring-1 ring-slate-200">{kots.length}</span>
      </h2>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
        {oldestFirst.map((kot) => <KotCard key={kot.id} kot={kot} {...rest} />)}
        {kots.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-slate-400">
            <ChefHat size={40} strokeWidth={1.5} />
            <p className="text-base font-semibold text-slate-500">{column.empty}</p>
          </div>
        )}
      </div>
    </section>
  );
}
