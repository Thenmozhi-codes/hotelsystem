/** Input / select / textarea look shared by every form. Add more classes with a template string. */
export const inputClass =
  'min-h-[var(--tap)] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50 disabled:text-slate-400';

/** Label + control (+ optional hint). `required` only adds the red star; validation stays on the input. */
export default function Field({ label, hint, required = false, className = '', children }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[15px] font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
        {hint && <span className="ml-2 font-normal text-slate-400">{hint}</span>}
      </label>
      {children}
    </div>
  );
}
