import { useConfirmStore } from './confirm';
import Sheet from './Sheet';

const BTN = 'flex h-[var(--tap-lg)] items-center justify-center rounded-2xl px-4 text-lg font-semibold transition-[filter,transform] active:scale-[0.97]';

/** Mount once in App. Shows the sheet that confirmAction() asks for. */
export default function ConfirmHost() {
  const request = useConfirmStore((s) => s.request);
  const close = useConfirmStore((s) => s.close);
  if (!request) return null;

  const answer = (ok) => { request.resolve(ok); close(); };
  const confirmTone = request.tone === 'danger' ? 'bg-danger text-white' : 'bg-accent text-slate-900';

  return (
    <Sheet
      title={request.title}
      description={request.message || undefined}
      onClose={() => answer(false)}
      footer={(
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => answer(false)} className={`${BTN} border border-slate-300 bg-white text-slate-800`}>{request.cancelLabel}</button>
          <button type="button" onClick={() => answer(true)} className={`${BTN} ${confirmTone}`}>{request.confirmLabel}</button>
        </div>
      )}
    >
      <div className="h-1" />
    </Sheet>
  );
}
