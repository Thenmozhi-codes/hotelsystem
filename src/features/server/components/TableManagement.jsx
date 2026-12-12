import { useMemo } from 'react';
import { useActiveOrders } from '../../orders/hooks';
import { statusOf } from '../tableStatus';
import TableGrid from './TableGrid';
import TakeawayList from './TakeawayList';
import { useServerStore } from '../store';

/**
 * The server's table screen. Dine-In / Takeaway switching lives only in the bottom dock (Tables / Takeaway),
 * so there is no second toggle up here. TableGrid shows zones, status chips + search and the table cards.
 */
export default function TableManagement({ tables, userId, onSelect, takeawayOrders, onNewTakeaway, onOpenTakeaway, onPayTakeaway }) {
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
      {mode === 'dinein' ? (
        <TableGrid rows={rows} userId={userId} onSelect={onSelect} />
      ) : (
        <TakeawayList orders={takeawayOrders} onNew={onNewTakeaway} onOpen={onOpenTakeaway} onPay={onPayTakeaway} />
      )}
    </div>
  );
}
