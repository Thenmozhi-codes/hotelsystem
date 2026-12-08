import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ITEMS_PER_PAGE, pageButtons } from '../utils';

const arrowClass =
  'p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors';

export default function Pagination({ page, totalPages, totalItems, start, onPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-200">
      <div className="text-xs text-slate-500">
        Showing {start + 1}–{Math.min(start + ITEMS_PER_PAGE, totalItems)} of {totalItems}
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => onPage(page - 1)} disabled={page === 1} className={arrowClass}>
          <ChevronLeft size={16} />
        </button>
        {pageButtons(page, totalPages).map((b) =>
          b.type === 'gap' ? (
            <span key={`gap-${b.key}`} className="w-8 text-center text-slate-400">…</span>
          ) : (
            <button
              key={b.page}
              onClick={() => onPage(b.page)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                page === b.page ? 'bg-primary text-white shadow-sm shadow-primary/20' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {b.page}
            </button>
          )
        )}
        <button onClick={() => onPage(page + 1)} disabled={page === totalPages} className={arrowClass}>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
