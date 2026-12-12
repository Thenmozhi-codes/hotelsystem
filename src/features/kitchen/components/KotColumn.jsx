import { ChefHat } from 'lucide-react';
import KotCard from './KotCard';

/**
 * One stage of the kitchen: its tickets, oldest first (so the late, glowing ones are always on top).
 * Colour is only the small dot next to the title.
 * Below the lg breakpoint only the stage picked in the tab bar is shown (`active`) and its tickets flow in a card grid;
 * from lg up all three stages sit side by side, one ticket per row.
 */
export default function KotColumn({ column, kots, active = true, ...rest }) {
  const oldestFirst = [...kots].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  return (
    <section aria-label={column.title} className={`${active ? 'flex' : 'hidden lg:flex'} min-h-0 flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-2`}>
      <h2 className="mb-1.5 hidden shrink-0 items-center gap-2 px-1 text-sm font-semibold text-slate-900 lg:flex">
        <span className={`h-2.5 w-2.5 rounded-full ${column.dot}`} aria-hidden="true" />
        {column.title}
        <span className="ml-auto flex h-7 min-w-7 items-center justify-center rounded-full bg-white px-2 text-xs font-bold tabular-nums text-slate-700 ring-1 ring-slate-200">{kots.length}</span>
      </h2>
      {/* p-2 leaves room for the red glow of a late ticket, which would otherwise be cut off at the edge of this scroll area */}
      <div className="touch-scroll grid flex-1 grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] content-start items-start gap-2 p-1.5 lg:flex lg:flex-col lg:items-stretch">
        {oldestFirst.map((kot) => <KotCard key={kot.id} kot={kot} {...rest} />)}
        {kots.length === 0 && (
          <div className="col-span-full flex flex-1 flex-col items-center justify-center gap-2 py-8 text-slate-400">
            <ChefHat size={30} strokeWidth={1.5} />
            <p className="text-xs font-semibold text-slate-500">{column.empty}</p>
          </div>
        )}
      </div>
    </section>
  );
}
