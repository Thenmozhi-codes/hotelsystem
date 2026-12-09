import { useMemo, useSyncExternalStore } from 'react';

// Which dishes this till sells most. Kept in this browser only (localStorage); it learns from taps.
const KEY = 'pos.itemTaps';
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
};
let counts = read();
const listeners = new Set();

export function recordPick(id, qty = 1) {
  counts = { ...counts, [id]: (counts[id] ?? 0) + qty };
  try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch { /* storage full or blocked: keep in memory */ }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/** Most-picked available items, best first. Empty until something has been picked. */
export function usePopularItems(menu, limit = 12) {
  const tapped = useSyncExternalStore(subscribe, () => counts);
  return useMemo(
    () => (menu ?? []).filter((i) => i.is_available && tapped[i.id] > 0).sort((a, b) => tapped[b.id] - tapped[a.id]).slice(0, limit),
    [menu, tapped, limit]
  );
}

/** Small per-device view preferences (e.g. photo tiles vs compact tiles). */
export function readPref(key, fallback) {
  try { const v = localStorage.getItem(key); return v === null ? fallback : v; } catch { return fallback; }
}
export function writePref(key, value) {
  try { localStorage.setItem(key, value); } catch { /* ignore */ }
}
