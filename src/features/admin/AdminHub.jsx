import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from './components/PageHeader';

// One colour per tile, so a person can find "the green one" or "the purple one" without reading.
// Full class names are spelled out because Tailwind needs to see them.
const COLOURS = [
  { panel: 'bg-sky-50 group-hover:bg-sky-100', icon: 'text-sky-600', btn: 'bg-sky-600', edge: 'hover:border-sky-400 focus-visible:border-sky-500' },
  { panel: 'bg-emerald-50 group-hover:bg-emerald-100', icon: 'text-emerald-600', btn: 'bg-emerald-600', edge: 'hover:border-emerald-400 focus-visible:border-emerald-500' },
  { panel: 'bg-violet-50 group-hover:bg-violet-100', icon: 'text-violet-600', btn: 'bg-violet-600', edge: 'hover:border-violet-400 focus-visible:border-violet-500' },
  { panel: 'bg-amber-50 group-hover:bg-amber-100', icon: 'text-amber-600', btn: 'bg-amber-600', edge: 'hover:border-amber-400 focus-visible:border-amber-500' },
  { panel: 'bg-rose-50 group-hover:bg-rose-100', icon: 'text-rose-600', btn: 'bg-rose-600', edge: 'hover:border-rose-400 focus-visible:border-rose-500' },
  { panel: 'bg-teal-50 group-hover:bg-teal-100', icon: 'text-teal-600', btn: 'bg-teal-600', edge: 'hover:border-teal-400 focus-visible:border-teal-500' },
  { panel: 'bg-indigo-50 group-hover:bg-indigo-100', icon: 'text-indigo-600', btn: 'bg-indigo-600', edge: 'hover:border-indigo-400 focus-visible:border-indigo-500' },
  { panel: 'bg-fuchsia-50 group-hover:bg-fuchsia-100', icon: 'text-fuchsia-600', btn: 'bg-fuchsia-600', edge: 'hover:border-fuchsia-400 focus-visible:border-fuchsia-500' },
];

/**
 * The tile grid of one section.
 * Every section uses the SAME tile size (4 columns, 2 rows on a landscape screen, like the Setting page),
 * so Purchase with 3 tiles and Setting with 8 tiles look like one family. Few tiles just fill from the top left.
 * Each tile is a coloured picture, then the name, one plain line, and an arrow button; all of it scales with the tile.
 */
export default function AdminHub({ section }) {
  const SectionIcon = section.icon;

  return (
    <div className="flex h-full min-h-0 flex-col gap-5">
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-accent">
          <SectionIcon size={28} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1"><PageHeader title={section.label} description={section.blurb} /></div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-5 landscape:grid-cols-4 landscape:grid-rows-[repeat(2,minmax(11rem,1fr))] landscape:auto-rows-[minmax(11rem,1fr)] portrait:auto-rows-[clamp(12rem,22vh,18rem)]">
        {section.pages.map(({ key, label, hint, icon: Icon }, i) => {
          const c = COLOURS[i % COLOURS.length];
          return (
            <Link
              key={key}
              to={`/admin/${section.key}/${key}`}
              aria-label={`${label}. ${hint}`}
              className={`group flex flex-col overflow-hidden rounded-3xl border-2 border-slate-200 bg-white p-3 shadow-sm transition-all [container-type:size] hover:shadow-lg focus-visible:outline-none active:scale-[0.985] ${c.edge}`}
            >
              {/* The picture: a big icon on a soft colour */}
              <span className={`flex min-h-0 flex-1 items-center justify-center rounded-2xl transition-colors ${c.panel}`}>
                <span className="flex aspect-square w-[min(44cqw,38cqh)] items-center justify-center rounded-full bg-white shadow-sm">
                  <Icon className={`h-1/2 w-1/2 ${c.icon}`} strokeWidth={1.6} aria-hidden="true" />
                </span>
              </span>

              {/* The words: name, one plain line, and an arrow that says "tap to open" */}
              <span className={`flex shrink-0 items-center gap-3 px-3 pb-2 pt-4`}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[clamp(1.125rem,6.5cqw,2rem)] font-semibold leading-tight text-slate-900">{label}</span>
                  <span className="mt-1 block text-[clamp(0.9375rem,4cqw,1.25rem)] leading-snug text-slate-500">{hint}</span>
                </span>
                <span className={`flex h-[clamp(2.75rem,9cqw,4rem)] w-[clamp(2.75rem,9cqw,4rem)] shrink-0 items-center justify-center rounded-full text-white transition-transform group-hover:translate-x-1 ${c.btn}`}>
                  <ArrowRight className="h-1/2 w-1/2" strokeWidth={2.25} aria-hidden="true" />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}