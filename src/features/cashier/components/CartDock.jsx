import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { ChevronUp, ShoppingBag, X } from 'lucide-react';
import { selectCartTotal, useCartStore } from '../../cart/store';
import AnimatedNumber from '../../pos/components/AnimatedNumber';

/** Bottom bar for screens too narrow for the side cart: shows the running total and opens the cart sheet. */
export function CartBar({ onOpen }) {
  const qty = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const total = useCartStore(selectCartTotal);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full shrink-0 cursor-pointer items-center justify-between gap-3 bg-gradient-to-r from-slate-900 to-slate-950 px-5 py-4 text-left text-white shadow-[0_-8px_24px_-8px_rgb(60_40_20/0.4)] min-[720px]:hidden"
    >
      <span className="flex items-center gap-3">
        <span className="relative">
          <ShoppingBag size={22} className="text-accent" />
          {qty > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold">{qty}</span>
          )}
        </span>
        <span className="text-sm font-semibold">{qty > 0 ? 'View cart' : 'Cart is empty'}</span>
      </span>
      <span className="flex items-center gap-2">
        <AnimatedNumber value={total} className="font-display text-xl font-semibold" />
        <ChevronUp size={18} className="text-slate-400" />
      </span>
    </button>
  );
}

/** Slide-up cart for narrow screens. `children` is the cart panel. */
export function CartSheet({ open, onOpenChange, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm min-[720px]:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none min-[720px]:hidden"
        >
          <Dialog.Title className="sr-only">Cart</Dialog.Title>
          <motion.div
            className="flex min-h-0 flex-1 flex-col"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 36 }}
          >
            <Dialog.Close
              aria-label="Close cart"
              className="absolute right-3 top-3 z-10 cursor-pointer rounded-full bg-white/10 p-2 text-white backdrop-blur hover:bg-white/20"
            >
              <X size={18} />
            </Dialog.Close>
            {children}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
