import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ITEMS_PER_PAGE, pageButtons } from '../utils';

const arrowClass =
  'flex h-[var(--tap)] w-[var(--tap)] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 active:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors';

export default function Pagination({ page, totalPages, totalItems, start, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-200">
      <div className="text-base text-slate-500">
        Showing {start + 1}–{Math.min(start + ITEMS_PER_PAGE, totalItems)} of {totalItems}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => onPage(page - 1)} disabled={page === 1} aria-label="Previous page" className={arrowClass}>
          <ChevronLeft size={20} />
        </button>
        {pageButtons(page, totalPages).map((b) =>
          b.type === 'gap' ? (
            <span key={`gap-${b.key}`} className="w-6 text-center text-slate-400">…</span>
          ) : (
            <button
              key={b.page}
              onClick={() => onPage(b.page)}
              className={`h-[var(--tap)] min-w-[var(--tap)] rounded-xl px-1 text-base font-semibold transition-colors ${
                page === b.page ? 'bg-slate-900 text-white' : 'text-slate-700 active:bg-slate-100'
              }`}
            >
              {b.page}
            </button>
          )
        )}
        <button onClick={() => onPage(page + 1)} disabled={page === totalPages} aria-label="Next page" className={arrowClass}>
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
