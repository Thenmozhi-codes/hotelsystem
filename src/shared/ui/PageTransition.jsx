import { motion } from 'motion/react';

/** Fades and lifts a page in. Give it a `key` that changes with the route so every navigation replays it. */
export default function PageTransition({ children }) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
