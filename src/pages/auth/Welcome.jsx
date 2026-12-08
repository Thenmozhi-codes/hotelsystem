import { motion } from 'motion/react';

/** Shown inside the card after a successful sign-in, just before the redirect. */
export default function Welcome({ name, destination }) {
  return (
    <div role="status" className="flex flex-col items-center text-center">
      <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
        <motion.circle
          cx="32" cy="32" r="28" fill="rgb(42 127 79 / 0.1)" stroke="#2a7f4f" strokeWidth="3"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: 'easeOut' }}
        />
        <motion.path
          d="M20 33 L29 42 L45 24" fill="none" stroke="#2a7f4f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.35, ease: 'easeOut' }}
        />
      </svg>
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-4 font-display text-2xl font-extrabold text-slate-900">
        Welcome, {name}
      </motion.p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }} className="mt-1 text-sm text-slate-500">
        Opening {destination}
      </motion.p>
    </div>
  );
}
