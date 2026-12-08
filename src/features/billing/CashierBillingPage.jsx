import { useMemo, useState } from 'react';
import { Banknote } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Spinner from '../../shared/ui/Spinner';
import { useActiveOrders } from '../orders/hooks';
import { useTables } from '../tables/hooks';
import BillingScreen from './BillingScreen';
import ActiveOrderList from './components/ActiveOrderList';

/** Cashier console: pick an active order on the left, bill it on the right. */
export default function CashierBillingPage() {
  const { user } = useAuth();
  const ordersQ = useActiveOrders();
  const tablesQ = useTables();
  const [selectedId, setSelectedId] = useState(null);

  const tables = tablesQ.data ?? [];
  const tableById = useMemo(() => new Map(tables.map((t) => [t.id, t])), [tables]);

  if (ordersQ.isPending || tablesQ.isPending) return <Spinner />;

  if (ordersQ.isError || tablesQ.isError) {
    return (
      <div className="p-8 text-center text-slate-600">
        Couldn't load the cashier console.{' '}
        <button
          onClick={() => [ordersQ, tablesQ].forEach((q) => q.isError && q.refetch())}
          className="text-primary font-bold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  const orders = ordersQ.data;
  // Derived, not synced: an order that gets paid or closed elsewhere just drops out of the list.
  const selected = orders.find((o) => o.id === selectedId) ?? null;

  return (
    <div className="h-[calc(100vh-8rem)] min-h-[600px] flex flex-col md:flex-row overflow-hidden gap-6">
      <ActiveOrderList orders={orders} tableById={tableById} userId={user?.id} selectedId={selected?.id ?? null} onSelect={setSelectedId} />

      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
        {selected ? (
          <BillingScreen orderId={selected.id} tables={tables} userId={user?.id} onDone={() => setSelectedId(null)} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Banknote size={64} className="mb-4 opacity-20" />
            <p className="text-xl font-medium">Select an order to generate bill</p>
          </div>
        )}
      </div>
    </div>
  );
}
