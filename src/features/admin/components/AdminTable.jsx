/**
 * Flat bordered table. columns: [{ key, label, align?: 'right', render?(row), className? }]
 * Numbers should use align 'right' so the digits line up.
 */
export default function AdminTable({ columns, rows, rowKey = 'id', footer = null, empty = 'Nothing here yet.' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-500">
              {columns.map((c) => <th key={c.key} className={`px-4 py-3 ${c.align === 'right' ? 'text-right' : ''}`}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={row[rowKey] ?? i} className="hover:bg-slate-50/60">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-slate-800 ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.className ?? ''}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-400">{empty}</td></tr>}
          </tbody>
          {footer && <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">{footer}</tfoot>}
        </table>
      </div>
    </div>
  );
}

/** Edit / delete buttons for the last column of a row. */
export function RowActions({ onEdit, onDelete, busy = false }) {
  const btn = 'h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';
  return (
    <div className="flex justify-end gap-1">
      {onEdit && <button type="button" onClick={onEdit} className={`${btn} text-slate-700 hover:bg-slate-100`}>Edit</button>}
      {onDelete && <button type="button" disabled={busy} onClick={onDelete} className={`${btn} text-danger hover:bg-danger/10`}>Delete</button>}
    </div>
  );
}

export const StatusPill = ({ tone = 'neutral', children }) => {
  const tones = { neutral: 'bg-slate-100 text-slate-600', success: 'bg-st-free/10 text-st-free', warn: 'bg-st-occupied-soft text-st-occupied', danger: 'bg-danger/10 text-danger' };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
};
