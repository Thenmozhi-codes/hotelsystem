import { useEffect, useState } from 'react';

/** True while the CSS media query matches. Re-renders when it flips (rotate phone, resize window). */
export function useMedia(query) {
  const read = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(read);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Phones (below Tailwind's md breakpoint). Tablets and kiosks keep the big touch layout. */
export const useIsMobile = () => useMedia('(max-width: 767px)');
