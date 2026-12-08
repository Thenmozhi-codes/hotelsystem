import { useEffect, useRef } from 'react';

const isTyping = (target) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Keyboard shortcuts. `handlers` maps a combo to a function: 'mod+k' (Ctrl or Cmd), 'mod+enter', '/'.
 * A handler may return false to leave the key alone (so '/' can still be typed in a text box).
 * Bare keys such as '/' are ignored while the person is typing in a field.
 */
export function useHotkeys(handlers, enabled = true) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event) => {
      const mod = event.ctrlKey || event.metaKey;
      const combo = `${mod ? 'mod+' : ''}${event.key.toLowerCase()}`;
      const handler = latest.current[combo];
      if (!handler) return;
      if (!mod && isTyping(event.target)) return;
      if (handler(event) !== false) event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
