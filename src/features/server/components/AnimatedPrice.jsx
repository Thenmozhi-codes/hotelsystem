import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';

/** Counts smoothly from the old amount to the new one. */
export default function AnimatedPrice({ value }) {
  const ref = useRef(null);
  const previous = useRef(value);
  const reduced = useReducedMotion();

  useEffect(() => {
    const controls = animate(previous.current, value, {
      duration: reduced ? 0 : 0.4,
      onUpdate: (v) => {
        previous.current = v;
        if (ref.current) ref.current.textContent = `₹${v.toFixed(2)}`;
      },
    });
    return () => controls.stop();
  }, [value, reduced]);

  return <span ref={ref} />;
}
