import { useDeferredValue, useEffect, useMemo } from 'react';
import { Receipt, Search } from 'lucide-react';
import InvoiceModal from './components/InvoiceModal';
import InvoiceTable from './components/InvoiceTable';
import Pagination from './components/Pagination';
import { useInvoice, useInvoices } from './hooks';
import { useHistoryStore } from './store';
import { filterInvoices, paginate } from './utils';

export default function HistoryPage() {
  const search = useHistoryStore((s) => s.search);
  const requestedPage = useHistoryStore((s) => s.page);
  const selectedInvoiceId = useHistoryStore((s) => s.selectedInvoiceId);
  const { setSearch, setPage, openInvoice, closeInvoice, reset } = useHistoryStore.getState();

  const invoicesQ = useInvoices();
  const invoiceQ = useInvoice(selectedInvoiceId);

  // Leaving the page must not leave a stale search / open receipt behind.
  useEffect(() => () => reset(), [reset]);

  // The input stays instant; filtering a long history may lag a frame behind the typing.
  const deferredSearch = useDeferredValue(search);
  const filtered = useMemo(() => filterInvoices(invoicesQ.data ?? [], deferredSearch), [invoicesQ.data, deferredSearch]);
  const { page, totalItems, totalPages, start, rows } = paginate(filtered, requestedPage);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-50 to-white shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Receipt className="text-primary" size={28} />
            Invoice History
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {totalItems} invoice{totalItems !== 1 ? 's' : ''} found
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="search"
            placeholder="Search by invoice, order, or cashier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            enterKeyHint="search" className="min-h-[var(--tap)] w-full pl-11 pr-4 border border-slate-300 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-base bg-white transition-all"
          />
        </div>
      </div>

      <div className="touch-scroll flex-1 p-4 pt-4 sm:p-6">
        {invoicesQ.isPending ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl" />)}
          </div>
        ) : invoicesQ.isError ? (
          <div className="text-center py-16 text-slate-600">
            Failed to fetch invoice history.{' '}
            <button onClick={() => invoicesQ.refetch()} className="text-primary font-bold underline">Retry</button>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <Receipt className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-slate-700 font-medium">No invoices found</h3>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <InvoiceTable invoices={rows} onView={openInvoice} />
        )}

        {invoicesQ.isSuccess && (
          <Pagination page={page} totalPages={totalPages} totalItems={totalItems} start={start} onPage={setPage} />
        )}
      </div>

      {selectedInvoiceId && (
        <InvoiceModal
          invoice={invoiceQ.data}
          isLoading={invoiceQ.isPending}
          isError={invoiceQ.isError}
          onRetry={() => invoiceQ.refetch()}
          onClose={closeInvoice}
        />
      )}
    </div>
  );
}
