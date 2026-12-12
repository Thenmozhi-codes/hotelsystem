import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';

const WIDTH = { sm: 'max-w-xl', md: 'max-w-2xl', lg: 'max-w-3xl', xl: 'max-w-5xl', full: 'max-w-none' };
const FIRST_FIELD = 'input:not([type=hidden]):not([type=checkbox]):not([type=file]), textarea, select';

// Several pages can be open at once (e.g. "Are you sure?" on top of a form): only the top one answers Esc,
// and the app behind stays locked until the last one closes.
const stack = [];
let locks = 0;
let savedOverflow = '';

/**
 * The one "screen" every former pop-up uses. It fills the whole display with a big Back button on top,
 * the content in the middle and (optionally) a button bar at the bottom. Nothing floats over the page any more.
 * Mount it only while it is open: {open && <FullPage ... />}
 *
 *   title, description, icon : header text
 *   actions                  : extra buttons on the right of the header
 *   footer                   : the bottom button bar (Save / Cancel ...)
 *   size                     : sm | md | lg | xl | full  (how wide the content column is)
 *   card                     : false when the content brings its own background
 *   autoFocus                : true to start in the first form field
 *   z                        : stacking level; use a higher one for a page that opens on top of another
 */
export default function FullPage({
  title, description, icon = null, size = 'md', onClose, children,
  footer = null, actions = null, backLabel = 'Back', autoFocus = false, card = true, z = 'z-[60]',
}) {
  const rootRef = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const width = WIDTH[size] ?? WIDTH.md;

  useEffect(() => { closeRef.current = onClose; });

  // Esc goes back, and the app behind cannot be tapped, tabbed into or scrolled while this page is open.
  useEffect(() => {
    const entry = {};
    stack.push(entry);
    const opener = document.activeElement;
    const app = document.getElementById('app');
    if (locks++ === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      app?.setAttribute('inert', '');
    }
    const onKey = (e) => {
      if (e.key === 'Escape' && stack[stack.length - 1] === entry) {
        e.preventDefault();
        closeRef.current?.();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(entry), 1);
      if (--locks === 0) {
        document.body.style.overflow = savedOverflow;
        app?.removeAttribute('inert');
      }
      if (opener instanceof HTMLButtonElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  // Start in the first field (forms) or on the page itself, never on a random button underneath.
  useEffect(() => {
    const root = rootRef.current;
    const field = autoFocus ? root?.querySelector(`[data-page-body] :is(${FIRST_FIELD})`) : null;
    (field ?? root)?.focus({ preventScroll: true });
  }, [autoFocus]);

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={`fixed inset-0 ${z} flex flex-col bg-slate-50 text-slate-900 outline-none animate-fade-in print:static print:block`}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] sm:px-5">
        <button
          type="button"
          onClick={onClose}
          className="flex h-[var(--tap)] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white pl-3 pr-4 text-base font-semibold text-slate-800 transition-colors active:bg-slate-100"
        >
          <ArrowLeft size={22} aria-hidden="true" /> {backLabel}
        </button>
        {icon && <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">{icon}</div>}
        <div className="min-w-0 flex-1">
          <h1 id={titleId} className="truncate text-xl font-semibold leading-tight text-slate-900 sm:text-2xl">{title}</h1>
          {description && <p className="truncate text-sm text-slate-500 sm:text-base">{description}</p>}
        </div>
        {actions}
      </header>

      <div data-page-body className="touch-scroll min-h-0 flex-1 print:overflow-visible">
        <div className={`mx-auto w-full ${width} p-3 sm:p-5`}>
          {card ? <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">{children}</div> : children}
        </div>
      </div>

      {footer && (
        <footer className="shrink-0 border-t border-slate-200 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-5 print:hidden">
          <div className={`mx-auto w-full ${width}`}>{footer}</div>
        </footer>
      )}
    </div>,
    document.body
  );
}
