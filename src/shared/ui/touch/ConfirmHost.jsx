import { useConfirmStore } from './confirm';
import ConfirmPage from '../ConfirmPage';

/** Mount once in App. Shows the full-page "Are you sure?" that confirmAction() asks for. */
export default function ConfirmHost() {
  const request = useConfirmStore((s) => s.request);
  const close = useConfirmStore((s) => s.close);
  if (!request) return null;

  const answer = (ok) => { request.resolve(ok); close(); };

  return (
    <ConfirmPage
      z="z-[80]"
      title={request.title}
      message={request.message || undefined}
      confirmLabel={request.confirmLabel}
      cancelLabel={request.cancelLabel}
      tone={request.tone}
      onConfirm={() => answer(true)}
      onCancel={() => answer(false)}
    />
  );
}
