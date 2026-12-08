import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Pagination from '../../shared/ui/Pagination';
import Spinner from '../../shared/ui/Spinner';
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

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this table?')) return;
    remove.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manage Tables</h1>
          <p className="text-slate-500">
            {tables.length} table{tables.length !== 1 ? 's' : ''} in total
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
        >
          <Plus size={20} />
          <span>Add Table</span>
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
