import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-xl', xl: 'max-w-2xl' };

const FIRST_FIELD = 'input:not([type=hidden]):not([type=checkbox]):not([type=file]), textarea, select';

/**
 * Shared dialog. Mount it only while it is open (`{open && <Modal ... />}`).
 * Focus is trapped inside, Esc closes, the page behind cannot scroll, and screen readers get a titled dialog.
 * Clicking the dark backdrop does NOT close it, so a half-filled form is never lost by a stray click.
 */
export default function Modal({ title, description, icon = null, size = 'md', onClose, children }) {
  const contentRef = useRef(null);

  // Start in the first form field instead of the close button.
  const focusFirstField = (event) => {
    const field = contentRef.current?.querySelector(FIRST_FIELD);
    if (field) {
      event.preventDefault();
      field.focus();
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
          />
        </Dialog.Overlay>

        <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <Dialog.Content
            ref={contentRef}
            asChild
            {...(description ? {} : { 'aria-describedby': undefined })}
            onOpenAutoFocus={focusFirstField}
            onPointerDownOutside={(event) => event.preventDefault()}
            onInteractOutside={(event) => event.preventDefault()}
          >
            <motion.div
              className={`pointer-events-auto flex max-h-[94dvh] w-full ${SIZES[size]} flex-col overflow-hidden rounded-t-3xl border border-slate-200 sm:max-h-[90dvh] sm:rounded-2xl bg-white shadow-2xl`}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            >
              <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  {icon && (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {icon}
                    </div>
                  )}
                  <div className="min-w-0">
                    <Dialog.Title className="font-display text-xl font-semibold text-slate-900">{title}</Dialog.Title>
                    {description ? (
                      <Dialog.Description className="mt-0.5 text-sm text-slate-500">{description}</Dialog.Description>
                    ) : null}
                  </div>
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="flex h-[var(--tap)] w-[var(--tap)] shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200/60 text-slate-600 transition-colors active:bg-slate-300"
                >
                  <X size={22} />
                </Dialog.Close>
              </header>

              <div className="touch-scroll min-h-0 flex-1">{children}</div>
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Button row at the bottom of a form inside a Modal. */
export function ModalFooter({ children }) {
  return <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pb-[max(0rem,env(safe-area-inset-bottom))] pt-5 max-sm:[&>*]:flex-1">{children}</div>;
}
