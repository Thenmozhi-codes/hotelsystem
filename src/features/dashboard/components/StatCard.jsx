// Two kinds of number on the dashboard:
//  - HeroStat: the one number the owner opens the screen for (today's sales). Big, on navy.
//  - StatCard: everything else. Quiet white card. It only turns amber or red when it needs attention.
const ATTENTION = {
  none: { card: 'border-slate-200 bg-white', chip: 'bg-slate-100 text-slate-600', note: '' },
  warn: { card: 'border-st-occupied bg-st-occupied-soft', chip: 'bg-st-occupied/20 text-st-occupied', note: 'text-st-occupied' },
  alert: { card: 'border-danger bg-danger/5', chip: 'bg-danger/15 text-danger', note: 'text-danger' },
};

export function HeroStat({ title, value, caption, children }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
      <div>
        <p className="text-base font-medium text-slate-300">{title}</p>
        <p className="mt-1 text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] font-bold leading-none tracking-tight">{value}</p>
        {caption && <p className="mt-2 text-base text-slate-300">{caption}</p>}
      </div>
      {children}
    </div>
  );
}

export default function StatCard({ title, value, icon: Icon, attention = 'none', note }) {
  const a = ATTENTION[attention] || ATTENTION.none;
  return (
    <div className={`flex items-center gap-3 rounded-2xl border-2 p-4 ${a.card}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.chip}`}>
        <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className="text-3xl font-bold leading-tight text-slate-900">{value}</p>
        {note && <p className={`text-sm font-semibold ${a.note}`}>{note}</p>}
      </div>
    </div>
  );
}
