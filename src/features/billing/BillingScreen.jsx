import { useOrder } from '../orders/hooks';
import Spinner from '../../shared/ui/Spinner';
import BillingWorkspace from './components/BillingWorkspace';

/** Loads an order by id and bills it. `onBack` is optional (a split-view page has no back button). `onSwitch(orderId)` opens another order, e.g. the new bill after a split. */
export default function BillingScreen({ orderId, tables, userId, onBack, onDone, onSwitch, onAddItems }) {
  const orderQ = useOrder(orderId);

  if (orderQ.isPending) return <Spinner />;
  if (orderQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Error loading order.{' '}
        <button onClick={() => orderQ.refetch()} className="text-primary font-bold underline">Retry</button>
        {onBack && (
          <>
            {' · '}
            <button onClick={onBack} className="text-slate-500 underline">Back</button>
          </>
        )}
      </div>
    );
  }

  const order = orderQ.data;
  const table = order.table_id ? tables.find((t) => t.id === order.table_id) ?? null : null;
  return <BillingWorkspace key={order.id} order={order} table={table} userId={userId} onBack={onBack} onDone={onDone} onSwitch={onSwitch} onAddItems={onAddItems} />;
}
