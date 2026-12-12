import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

const WIDTH = { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl', xl: 'sm:max-w-5xl' };

/**
 * Touch dialog. A bottom sheet on phones and small tablets (thumb reaches it), a centred card on wide screens.
 * Tapping the dark area closes it, so use it for choices and confirmations, not for long forms (those use Modal).
 * Mount it only while open: {open && <Sheet ... />}
 */
export default function Sheet({ title, description, size = 'sm', tall = false, onClose, children, footer = null }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-slate-950/50 backdrop-blur-[2px]" />
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
          <Dialog.Content
            {...(description ? {} : { 'aria-describedby': undefined })}
            asChild
          >
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 38 }}
              className={`pointer-events-auto flex ${tall ? 'h-[94dvh] max-h-[94dvh] sm:h-[min(90dvh,56rem)]' : 'max-h-[min(88dvh,46rem)]'} w-full flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl ${WIDTH[size]}`}
            >
              <header className="flex shrink-0 items-center gap-3 px-5 pb-2 pt-4">
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-[clamp(1.125rem,1rem+0.5vw,1.375rem)] font-semibold leading-tight text-slate-900">{title}</Dialog.Title>
                  {description && <Dialog.Description className="mt-1 text-base text-slate-500">{description}</Dialog.Description>}
                </div>
                <Dialog.Close aria-label="Close" className="flex h-[var(--tap)] w-[var(--tap)] shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 active:bg-slate-200">
                  <X size={22} />
                </Dialog.Close>
              </header>
              <div className="touch-scroll min-h-0 flex-1 px-5 pb-3 pt-2">{children}</div>
              {footer && <div className="shrink-0 border-t border-slate-100 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">{footer}</div>}
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
