import { memo, useMemo } from 'react';
import { Lock, Plus, Receipt, Unlock, Users } from 'lucide-react';
import { isLockedByOther } from '../../billing/utils';
import { groupByFloor } from '../../pos/utils';
import Badge from '../../../shared/ui/Badge';

const TableCard = memo(function TableCard({ table, userId, onOpen, onBill }) {
  const lockedByOther = Boolean(isLockedByOther(table, userId));
  const lockedBySelf = Boolean(table.is_locked) && table.lock_holder_id === userId; // is_locked arrives as 0/1; a bare 0 would print as text
  const isOccupied = table.status === 'occupied';
  const inactive = !table.is_active;

  const tone = inactive ? 'neutral' : lockedByOther ? 'danger' : isOccupied ? 'primary' : 'success';
  const label = inactive ? 'Inactive' : lockedByOther ? `Locked · ${table.locked_by_name?.split(' ')[0] ?? ''}` : isOccupied ? 'Occupied' : 'Available';

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
        inactive ? 'opacity-50' : lockedByOther ? 'opacity-70' : 'hover:-translate-y-0.5 hover:shadow-md'
      } ${isOccupied && !lockedByOther ? 'border-primary/50 bg-primary/5' : 'border-slate-200'}`}
    >
      {isOccupied && !lockedByOther && <span className="absolute right-3 top-3 h-2 w-2 animate-pulse rounded-full bg-primary" />}

      <button
        type="button"
        onClick={() => onOpen(table)}
        disabled={lockedByOther || inactive}
        className="flex cursor-pointer flex-col items-start gap-2 p-4 text-left disabled:cursor-not-allowed"
      >
        <p className="font-display text-3xl font-semibold leading-none text-slate-900">{table.table_no}</p>
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <Users size={13} /> {table.capacity} seats
        </p>
        <Badge tone={tone} dot>
          {lockedByOther && <Lock size={11} />}
          {lockedBySelf && <Unlock size={11} />}
          {label}
        </Badge>
      </button>

      <div className="mt-auto flex border-t border-slate-100">
        {isOccupied ? (
          <>
            <button
              type="button"
              onClick={() => onOpen(table)}
              disabled={lockedByOther}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-r border-slate-100 py-3 text-xs font-bold text-primary transition-colors hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={14} /> Add
            </button>
            <button
              type="button"
              onClick={() => onBill(table)}
              disabled={lockedByOther || !table.current_order_id}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-3 text-xs font-bold text-success transition-colors hover:bg-success/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Receipt size={14} /> Bill
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onOpen(table)}
            disabled={lockedByOther || inactive}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 py-3 text-xs font-bold text-primary transition-colors hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={14} /> New Order
          </button>
        )}
      </div>
    </div>
  );
});

export default function CashierTableGrid({ tables, userId, onOpen, onBill }) {
  const floors = useMemo(() => groupByFloor(tables), [tables]);
  const active = tables.filter((t) => t.is_active);
  const occupied = active.filter((t) => t.status === 'occupied').length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Dine-In Tables</h2>
          <p className="text-sm text-slate-500">
            {active.length - occupied} available · {occupied} occupied
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success" />Available</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" />Occupied</span>
          <span className="flex items-center gap-1.5"><Lock size={11} className="text-danger" />Locked</span>
        </div>
      </div>

      <div className="space-y-8">
        {floors.map(({ floor, tables: floorTables }) => (
          <section key={floor}>
            {floors.length > 1 && (
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">{floor}</h3>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {floorTables.map((table) => (
                <TableCard key={table.id} table={table} userId={userId} onOpen={onOpen} onBill={onBill} />
              ))}
            </div>
          </section>
        ))}
        {tables.length === 0 && <p className="py-16 text-center text-slate-400">No tables set up yet.</p>}
      </div>
    </div>
  );
}
