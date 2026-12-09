import { BellRing, CircleCheck, ConciergeBell, Users } from 'lucide-react';

/** Visual tokens per table state. Full class strings so Tailwind can see them. */
export const STATUS = {
  free: {
    art: { top: ['#ecfaf2', '#c8ecd9'], edge: '#a7d8bf', chair: ['#bfe8d1', '#8fd3b0'], back: '#78c49d' },
    label: 'Free', Icon: CircleCheck,
    card: 'border-slate-200 bg-white',
    bar: 'bg-st-free',
    body: 'from-emerald-500 to-emerald-700', chair: 'from-emerald-500 to-emerald-700',
    pill: 'bg-st-free/10 text-st-free', text: 'text-st-free', dot: 'bg-st-free',
    wrap: 'bg-st-free/10 text-st-free',
  },
  occupied: {
    art: { top: ['#fdeaea', '#f5c2c2'], edge: '#e3a0a0', chair: ['#f5b3b3', '#ea8d8d'], back: '#e07878' },
    label: 'Occupied', Icon: Users,
    card: 'border-st-occupied/40 bg-st-occupied-soft',
    bar: 'bg-st-occupied',
    body: 'from-red-500 to-red-700', chair: 'from-red-500 to-red-700',
    pill: 'bg-st-occupied/15 text-slate-800', text: 'text-st-occupied', dot: 'bg-st-occupied',
    wrap: 'bg-st-occupied/15 text-st-occupied',
  },
  bill: {
    art: { top: ['#e8f1fe', '#bfd6fa'], edge: '#9fbfee', chair: ['#bcd5fa', '#8fb7f3'], back: '#7aa5ec' },
    label: 'Billing', Icon: ConciergeBell,
    card: 'border-st-bill/40 bg-st-bill-soft',
    bar: 'bg-st-bill',
    body: 'from-blue-500 to-blue-700', chair: 'from-blue-500 to-blue-700',
    pill: 'bg-st-bill/15 text-st-bill', text: 'text-st-bill', dot: 'bg-st-bill',
    wrap: 'bg-st-bill/15 text-st-bill',
  },
  ready: {
    art: { top: ['#f2ebfe', '#d8c7fa'], edge: '#bda6f0', chair: ['#d3c1f9', '#b79bf3'], back: '#a687ee' },
    label: 'Food ready', Icon: BellRing,
    card: 'border-st-ready/40 bg-st-ready-soft',
    bar: 'bg-st-ready',
    body: 'from-violet-500 to-purple-700', chair: 'from-violet-500 to-purple-700',
    pill: 'bg-st-ready/15 text-st-ready', text: 'text-st-ready', dot: 'bg-st-ready',
    wrap: 'bg-st-ready/15 text-st-ready',
  },
};

export const STATUS_ORDER = ['free', 'occupied', 'bill', 'ready'];

export function statusOf(table, order) {
  if (order?.status === 'billing') return 'bill';
  if (order?.items?.some((i) => i.status === 'ready')) return 'ready';
  if (order || table.status === 'occupied') return 'occupied';
  return 'free';
}

export const pad = (n) => String(n).padStart(2, '0');

/** 00:27:18 */
export function formatClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
