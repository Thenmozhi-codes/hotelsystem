import { useMemo } from 'react';
import { useActiveOrders } from '../../orders/hooks';
import { statusOf } from '../../server/tableStatus';
import TableGrid from '../../server/components/TableGrid';

/**
 * Cashier's table picker: the same grid as the waiter's screen (zones, status chips, search, table cards).
 * Tapping a table opens its order; billing happens from the order screen or from Pending Orders.
 */
export default function CashierTableGrid({ tables, userId, onOpen }) {
  const orders = useActiveOrders().data ?? [];
  const rows = useMemo(
    () => tables.map((table) => {
      const order = orders.find((o) => o.table_id === table.id);
      return { table, order, key: statusOf(table, order) };
    }),
    [tables, orders]
  );
  return <TableGrid rows={rows} userId={userId} onSelect={onOpen} summary />;
}
