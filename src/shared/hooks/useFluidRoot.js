import { useEffect } from 'react';

/** Turns on the big-screen scale (see `html.fluid-root` in index.css) while the calling screen is mounted. */
export function useFluidRoot() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('fluid-root');
    return () => root.classList.remove('fluid-root');
  }, []);
}
