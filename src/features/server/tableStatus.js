import { BellRing, CalendarClock, CircleCheck, ConciergeBell, Users } from 'lucide-react';

/** Visual tokens per table state. Full class strings so Tailwind can see them. */
export const STATUS = {
  free: {
    art: { top: ['#ecfaf2', '#c8ecd9'], edge: '#a7d8bf', chair: ['#bfe8d1', '#8fd3b0'], back: '#78c49d' },
    label: 'Free', Icon: CircleCheck,
    card: 'border-emerald-100/80 bg-white',
    body: 'from-emerald-500 to-emerald-700', chair: 'from-emerald-500 to-emerald-700',
    pill: 'bg-emerald-100 text-emerald-700', text: 'text-emerald-600', dot: 'bg-emerald-500',
    wrap: 'bg-emerald-100 text-emerald-600',
  },
  occupied: {
    art: { top: ['#fdeaea', '#f5c2c2'], edge: '#e3a0a0', chair: ['#f5b3b3', '#ea8d8d'], back: '#e07878' },
    label: 'Occupied', Icon: Users,
    card: 'border-red-100 bg-red-50/70',
    body: 'from-red-500 to-red-700', chair: 'from-red-500 to-red-700',
    pill: 'bg-red-100 text-red-700', text: 'text-red-600', dot: 'bg-red-500',
    wrap: 'bg-red-100 text-red-500',
  },
  reserved: {
    art: { top: ['#fff4d1', '#fbe08f'], edge: '#efcf74', chair: ['#fbe39a', '#f4cf62'], back: '#ecc049' },
    label: 'Reserved', Icon: CalendarClock,
    card: 'border-amber-100 bg-amber-50/70',
    body: 'from-amber-400 to-orange-500', chair: 'from-amber-400 to-orange-500',
    pill: 'bg-yellow-100 text-yellow-800', text: 'text-yellow-700', dot: 'bg-yellow-400',
    wrap: 'bg-yellow-100 text-yellow-600',
  },
  bill: {
    art: { top: ['#e8f1fe', '#bfd6fa'], edge: '#9fbfee', chair: ['#bcd5fa', '#8fb7f3'], back: '#7aa5ec' },
    label: 'In Service', Icon: ConciergeBell,
    card: 'border-blue-100 bg-blue-50/70',
    body: 'from-blue-500 to-blue-700', chair: 'from-blue-500 to-blue-700',
    pill: 'bg-blue-100 text-blue-700', text: 'text-blue-600', dot: 'bg-blue-500',
    wrap: 'bg-blue-100 text-blue-500',
  },
  ready: {
    art: { top: ['#f2ebfe', '#d8c7fa'], edge: '#bda6f0', chair: ['#d3c1f9', '#b79bf3'], back: '#a687ee' },
    label: 'Food Ready', Icon: BellRing,
    card: 'border-purple-200 bg-purple-50/70',
    body: 'from-violet-500 to-purple-700', chair: 'from-violet-500 to-purple-700',
    pill: 'bg-purple-100 text-purple-700', text: 'text-purple-600', dot: 'bg-purple-500',
    wrap: 'bg-purple-100 text-purple-500',
  },
};

export const STATUS_ORDER = ['free', 'occupied', 'reserved', 'bill', 'ready'];

export function statusOf(table, order) {
  if (order?.status === 'billing') return 'bill';
  if (order?.items?.some((i) => i.status === 'ready')) return 'ready';
  if (order || table.status === 'occupied') return 'occupied';
  return table.status === 'reserved' ? 'reserved' : 'free';
}

export const pad = (n) => String(n).padStart(2, '0');

/** 00:27:18 */
export function formatClock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
