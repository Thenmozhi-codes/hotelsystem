import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Pagination from '../../shared/ui/Pagination';
import Spinner from '../../shared/ui/Spinner';
import { confirmAction } from '../../shared/ui/touch/confirm';
import { paginate } from '../../shared/lib/pagination';
import TableFormModal from './components/TableFormModal';
import TableList from './components/TableList';
import { useAdminTables, useDeleteTable } from './hooks';
import { useTablesStore } from './store';
import { TABLES_PER_PAGE } from './utils';

export default function TablesPage() {
  const tablesQ = useAdminTables();
  const remove = useDeleteTable();
  const [requestedPage, setPage] = useState(1);

  const editingId = useTablesStore((s) => s.editingId);
  const { openCreate, openEdit, closeForm } = useTablesStore.getState();

  // Leaving the page must not reopen a half-finished dialog next time.
  useEffect(() => () => closeForm(), [closeForm]);

  if (tablesQ.isPending) return <Spinner />;

  if (tablesQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load tables.{' '}
        <button onClick={() => tablesQ.refetch()} className="text-primary font-bold underline">Retry</button>
      </div>
    );
  }

  const tables = tablesQ.data;
  const { page, totalPages, totalItems, start, rows } = paginate(tables, requestedPage, TABLES_PER_PAGE);
  const editingTable = typeof editingId === 'number' ? tables.find((t) => t.id === editingId) : null;
  const formOpen = editingId === 'new' || !!editingTable;

  const handleDelete = async (id) => {
    const t = tables.find((x) => x.id === id);
    if (await confirmAction({ title: `Delete table ${t?.table_no ?? ''}?`.replace('  ', ' '), message: 'Past bills for this table are not affected.', confirmLabel: 'Delete' })) remove.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] font-semibold text-slate-900">Tables</h1>
          <p className="text-base text-slate-500">
            {tables.length} table{tables.length !== 1 ? 's' : ''} in total
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-accent text-slate-900 active:brightness-95 h-[var(--tap)] px-5 text-base font-semibold rounded-xl flex items-center gap-2 transition-[filter,transform] active:scale-[0.98] cursor-pointer"
        >
          <Plus size={20} />
          <span>Add table</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <TableList
          tables={rows}
          deletingId={remove.isPending ? remove.variables : null}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          start={start}
          pageSize={TABLES_PER_PAGE}
          onPage={setPage}
        />
      </div>

      {formOpen && <TableFormModal key={editingId} table={editingTable} onClose={closeForm} />}
    </div>
  );
}
