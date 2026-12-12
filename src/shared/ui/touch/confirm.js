import { create } from 'zustand';

/** State behind <ConfirmHost />. Use confirmAction() instead of touching it directly. */
export const useConfirmStore = create((set) => ({ request: null, close: () => set({ request: null }) }));

/**
 * Touch replacement for window.confirm. Resolves true when the person taps the confirm button, false otherwise.
 *   if (await confirmAction({ title: 'Delete this user?', confirmLabel: 'Delete' })) remove.mutate(id);
 */
export function confirmAction({ title, message = '', confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'danger' }) {
  return new Promise((resolve) => {
    useConfirmStore.setState({ request: { title, message, confirmLabel, cancelLabel, tone, resolve } });
  });
}
