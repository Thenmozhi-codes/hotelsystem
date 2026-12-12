/** Title row used by every admin page: heading, one line of help, and the page's main action on the right. */
export default function PageHeader({ title, description, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] font-semibold text-slate-900">{title}</h1>
        {description && <p className="mt-1.5 text-base text-slate-500">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}