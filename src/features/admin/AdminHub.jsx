import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import PageHeader from './components/PageHeader';

/**
 * The page list of one section (Purchase, Sales, Inventory, Settings).
 * Every page is a real button-sized tile (about 150px tall): a big icon, the name, one plain line, and a chevron.
 * The grid fills the width (4 across on a landscape screen), so a section with 3 pages and one with 8 look like the same family
 * and nothing is lost in a huge empty panel. One colour only: colour is kept for status, not decoration.
 */
export default function AdminHub({ section }) {
  const SectionIcon = section.icon;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-accent">
          <SectionIcon size={24} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1"><PageHeader title={section.label} description={section.blurb} /></div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
        {section.pages.map(({ key, label, hint, icon: Icon }) => (
          <Link
            key={key}
            to={`/admin/${section.key}/${key}`}
            aria-label={`${label}. ${hint}`}
            className="group flex min-h-[9.5rem] flex-col justify-between gap-4 rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm transition-[transform,border-color,background-color] focus-visible:border-accent focus-visible:outline-none active:scale-[0.98] active:border-accent active:bg-slate-50"
          >
            <span className="flex items-start justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-primary">
                <Icon size={30} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white transition-transform group-active:translate-x-0.5">
                <ChevronRight size={22} strokeWidth={2.25} aria-hidden="true" />
              </span>
            </span>
            <span className="block">
              <span className="block text-xl font-semibold leading-tight text-slate-900">{label}</span>
              <span className="mt-1 block text-base leading-snug text-slate-500">{hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
