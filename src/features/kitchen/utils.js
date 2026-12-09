// Pure helpers (no React) so they are easy to unit test.

export const STATUS_PRIORITY = { pending: 0, preparing: 1, ready: 2, served: 3 };

const NEXT_STATUS = { pending: 'preparing', preparing: 'ready', ready: 'served' };
export const getNextItemStatus = (status) => NEXT_STATUS[status] || null;

const ITEM_STATUS_CONFIG = {
  pending: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' },
  preparing: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400 animate-pulse' },
  ready: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400' },
  served: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400' },
};
export const getItemStatusConfig = (status) => ITEM_STATUS_CONFIG[status] || ITEM_STATUS_CONFIG.pending;

/** Ticket age: amber from 15 min, red from 30 min. */
export const WARN_MIN = 15;
export const LATE_MIN = 30;
export const ageTone = (mins) => (mins >= LATE_MIN ? 'late' : mins >= WARN_MIN ? 'warn' : 'ok');

/** 07:42, or 1:02:09 once a ticket is over an hour old. */
export function formatAge(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const two = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(sec)}` : `${two(m)}:${two(sec)}`;
}

export const getUrgencyClass = (createdAt, now) => {
  const minutes = (now - new Date(createdAt).getTime()) / 60000;
  if (minutes > 20) return 'border-danger bg-danger/5 shadow-danger/20';
  if (minutes > 10) return 'border-warning bg-warning/5 shadow-warning/20';
  return 'border-slate-200 bg-white';
};

/** A KOT's status is the least-advanced status among its items. */
export const deriveKotStatus = (items) =>
  items.reduce((min, i) => (STATUS_PRIORITY[i.status] < STATUS_PRIORITY[min] ? i.status : min), items[0].status);

export const dropServed = (kots) => kots.filter((k) => k.status !== 'served');

/** Returns a new KOT list with one item's status changed (used for optimistic updates). */
export const applyItemStatus = (kots, kotId, itemId, status) =>
  dropServed(
    kots.map((kot) => {
      if (kot.id !== kotId) return kot;
      const items = kot.items.map((i) => (i.id === itemId ? { ...i, status } : i));
      return { ...kot, items, status: deriveKotStatus(items) };
    })
  );

export const groupKotsByStatus = (kots) => ({
  pending: kots.filter((k) => k.status === 'pending'),
  preparing: kots.filter((k) => k.status === 'preparing'),
  ready: kots.filter((k) => k.status === 'ready'),
});

export const COLUMNS = [
  { status: 'pending', title: 'New Orders', empty: 'No new orders', dot: 'bg-red-500', accent: 'border-t-red-500', count: 'bg-red-500 text-white' },
  { status: 'preparing', title: 'Preparing', empty: 'Nothing in prep', dot: 'bg-amber-400 animate-pulse', accent: 'border-t-amber-400', count: 'bg-amber-400 text-slate-900' },
  { status: 'ready', title: 'Ready to Serve', empty: 'Nothing waiting for pickup', dot: 'bg-emerald-500', accent: 'border-t-emerald-500', count: 'bg-emerald-500 text-white' },
];
