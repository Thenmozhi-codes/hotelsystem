import { useEffect, useRef } from 'react';
import { animate } from 'motion/react';
import { formatINR } from '../utils';

/**
 * A number that counts up / down to its new value. React only ever renders the first text,
 * every later frame is written straight to the DOM, so re-renders never flash the final value.
 */
export default function AnimatedNumber({ value, format = formatINR, className = '' }) {
  const ref = useRef(null);
  const shown = useRef(value);
  const first = useRef(format(value));

  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: 0.35,
      ease: 'easeOut',
      onUpdate: (latest) => {
        shown.current = latest;
        if (ref.current) ref.current.textContent = format(latest);
      },
    });
    return () => controls.stop();
  }, [value, format]);

  return <span ref={ref} className={className}>{first.current}</span>;
}
