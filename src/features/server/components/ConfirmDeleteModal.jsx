import ConfirmPage from '../../../shared/ui/ConfirmPage';
import { useDeleteOrderItem } from '../../orders/hooks';
import { useServerStore } from '../store';

export default function ConfirmDeleteModal({ orderId }) {
  const itemId = useServerStore((s) => s.confirmDeleteId);
  const cancel = useServerStore((s) => s.cancelDelete);
  const remove = useDeleteOrderItem(orderId);

  if (!itemId) return null;

  return (
    <ConfirmPage
      title="Remove item?"
      message="This will remove the item from the active order. This action cannot be undone."
      confirmLabel="Remove"
      pending={remove.isPending}
      onCancel={cancel}
      onConfirm={() => remove.mutate(itemId, { onSuccess: cancel })}
    />
  );
}
