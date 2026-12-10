import { useMemo, useState } from 'react';
import { format, startOfMonth, startOfWeek, subDays } from 'date-fns';

const iso = (d) => format(d, 'yyyy-MM-dd');

export const PRESETS = [['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['month', 'This month'], ['custom', 'Custom']];

export function makeRange(preset) {
  const now = new Date();
  if (preset === 'today') return [iso(now), iso(now)];
  if (preset === 'yesterday') { const d = iso(subDays(now, 1)); return [d, d]; }
  if (preset === 'week') return [iso(startOfWeek(now, { weekStartsOn: 1 })), iso(now)];
  return [iso(startOfMonth(now)), iso(now)];
}

/** Report period state: { preset, range: [from, to], filters, choose(preset), setFrom, setTo }. */
export function useDateRange(initial = 'month') {
  const [preset, setPreset] = useState(initial);
  const [range, setRange] = useState(() => makeRange(initial));
  const filters = useMemo(() => ({ startDate: range[0], endDate: range[1] }), [range]);
  return {
    preset, range, filters,
    choose: (p) => { setPreset(p); if (p !== 'custom') setRange(makeRange(p)); },
    setFrom: (v) => { setPreset('custom'); setRange(([, to]) => [v, v > to ? v : to]); },
    setTo: (v) => { setPreset('custom'); setRange(([from]) => [v < from ? v : from, v]); },
  };
}

export const inRange = (dateStr, [from, to]) => String(dateStr).slice(0, 10) >= from && String(dateStr).slice(0, 10) <= to;
export const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const num = (v) => Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const dateLabel = (s) => format(new Date(s.length <= 10 ? `${s}T00:00:00` : s), 'dd MMM yyyy');

export function downloadCsv(filename, headers, rows) {
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
