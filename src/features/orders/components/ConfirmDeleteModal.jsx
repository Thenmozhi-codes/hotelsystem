import ConfirmPage from '../../../shared/ui/ConfirmPage';

/** Presentational "delete this order item?" page. */
export default function ConfirmDeleteModal({ open, onCancel, onConfirm, isPending }) {
  if (!open) return null;
  return (
    <ConfirmPage
      title="Delete item?"
      message="Are you sure you want to remove this item from the order?"
      confirmLabel="Delete"
      pending={isPending}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
