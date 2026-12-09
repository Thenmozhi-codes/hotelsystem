import { useMemo } from 'react';
import { useActiveOrders } from '../../orders/hooks';
import { statusOf } from '../tableStatus';
import ModeToggle from './ModeToggle';
import TableGrid from './TableGrid';
import TakeawayList from './TakeawayList';
import { useServerStore } from '../store';

/**
 * The server's table screen: mode pill on top, then (inside TableGrid) one row of zone chips + search,
 * one row of status chips with live counts, and the table cards. The old stat cards and legend are gone,
 * so a whole floor fits on the screen without scrolling.
 */
export default function TableManagement({ tables, userId, onSelect, takeawayOrders, onNewTakeaway, onOpenTakeaway }) {
  const mode = useServerStore((s) => s.mode);
  const orders = useActiveOrders().data ?? [];

  const rows = useMemo(
    () => tables.map((table) => {
      const order = orders.find((o) => o.table_id === table.id);
      return { table, order, key: statusOf(table, order) };
    }),
    [tables, orders]
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#fbfaf8]">
      {mode !== 'dinein' && <div className="shrink-0 px-4 pt-3 sm:px-6"><ModeToggle /></div>}

      {mode === 'dinein' ? (
        <TableGrid rows={rows} userId={userId} onSelect={onSelect} toolbar={<ModeToggle />} />
      ) : (
        <TakeawayList orders={takeawayOrders} onNew={onNewTakeaway} onOpen={onOpenTakeaway} />
      )}
    </div>
  );
}
