import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Measures an element and keeps the size up to date.
 * Usage: const [ref, { width, height }] = useElementSize();  <div ref={ref} />
 * The measured element must get its size from its parent (flex-1 / h-full), not from its content.
 */
export function useElementSize() {
  const [node, setNode] = useState(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!node) return undefined;
    const update = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [setNode, size];
}

export const pageCount = (total, perPage) => Math.max(1, Math.ceil(total / Math.max(1, perPage)));

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * How many fixed-height rows fit in `height`. When everything fits, no pager is needed (fitsAll).
 * Otherwise `pagerHeight` is reserved for the pager row.
 */
export function fitRows({ total, height, rowHeight, gap, pagerHeight }) {
  if (height <= 0) return { perPage: Math.max(1, total), fitsAll: true };
  const needed = total * (rowHeight + gap) - gap;
  if (needed <= height) return { perPage: Math.max(1, total), fitsAll: true };
  const perPage = Math.max(1, Math.floor((height - pagerHeight) / (rowHeight + gap)));
  return { perPage, fitsAll: false };
}

const isScroller = (el) => /(auto|scroll)/.test(getComputedStyle(el).overflowY);

/**
 * Makes the order screen fill the visible area edge to edge, whatever the layout around it looks like.
 *  - It cancels the padding of the scrolling area it sits in (measured, so a layout with no padding is fine too).
 *  - Its height is "bottom of that area (capped at the browser window) minus its own top", so it can never
 *    grow past the window.
 *  - It scrolls that area back to the top-left, so a leftover scroll never cuts off the top bar.
 * Usage: const fitRef = useFitViewport();  <div ref={fitRef} ...>
 */
export function useFitViewport() {
  const [node, setNode] = useState(null);

  useLayoutEffect(() => {
    if (!node) return undefined;
    let scroller = node.parentElement;
    while (scroller && scroller !== document.body && !isScroller(scroller)) scroller = scroller.parentElement;
    if (scroller === document.body) scroller = null;

    scroller?.scrollTo(0, 0);
    window.scrollTo(0, 0);

    const fit = () => {
      const pad = (side) => (scroller ? parseFloat(getComputedStyle(scroller)[`padding${side}`]) || 0 : 0);
      node.style.margin = `-${pad('Top')}px -${pad('Right')}px -${pad('Bottom')}px -${pad('Left')}px`;
      const windowBottom = window.visualViewport?.height ?? window.innerHeight;
      const areaBottom = scroller ? scroller.getBoundingClientRect().bottom : windowBottom;
      const top = node.getBoundingClientRect().top;
      node.style.height = `${Math.max(240, Math.floor(Math.min(windowBottom, areaBottom) - top))}px`;
    };
    fit();

    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    const observer = new ResizeObserver(fit);
    if (scroller) observer.observe(scroller);
    return () => {
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
      observer.disconnect();
    };
  }, [node]);

  return setNode;
}

/**
 * Two-tap confirm for dangerous buttons (no pop-up dialog on a kiosk).
 * First tap arms the button for `ms`; a second tap inside that time runs the action.
 * Usage: const [armed, trigger] = useTapToConfirm(); <button onClick={() => trigger(doIt)}>{armed ? 'Tap again' : 'Clear'}</button>
 */
export function useTapToConfirm(ms = 3000) {
  const [armed, setArmed] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const trigger = useCallback((action) => {
    if (armed) {
      clearTimeout(timer.current);
      setArmed(false);
      action();
      return;
    }
    setArmed(true);
    timer.current = setTimeout(() => setArmed(false), ms);
  }, [armed, ms]);
  return [armed, trigger];
}
