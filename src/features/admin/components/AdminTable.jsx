import { Pencil, Trash2 } from 'lucide-react';
import ActionButton from '../../../shared/ui/touch/ActionButton';

const cell = (c, row) => (c.render ? c.render(row) : row[c.key]);

/**
 * Phone layout: one card per row instead of a squeezed table.
 *   first column            -> card title
 *   column with mobile:'badge' (e.g. status) -> top-right of the card
 *   column with mobile:'hide'                -> not shown on phones
 *   other columns           -> small label + value, two per line
 *   column whose key starts with "_" (actions) -> button row at the bottom
 */
function CardList({ columns, rows, rowKey, empty }) {
  const shown = columns.filter((c) => c.mobile !== 'hide');
  const actions = shown.find((c) => c.key.startsWith('_'));
  const badges = shown.filter((c) => c.mobile === 'badge');
  const [title, ...rest] = shown.filter((c) => !c.key.startsWith('_') && c.mobile !== 'badge');
  const fields = rest.filter((c) => c.label);

  if (rows.length === 0) return <p className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center text-slate-400">{empty}</p>;

  return (
    <ul className="space-y-2.5">
      {rows.map((row, i) => (
        <li key={row[rowKey] ?? i} className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 text-[17px] font-bold leading-snug text-slate-900">{title ? cell(title, row) : null}</div>
            {badges.length > 0 && <div className="flex shrink-0 items-center gap-1.5">{badges.map((c) => <span key={c.key}>{cell(c, row)}</span>)}</div>}
          </div>

          {fields.length > 0 && (
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {fields.map((c) => (
                <div key={c.key} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{c.label}</dt>
                  <dd className="mt-0.5 break-words text-[15px] font-semibold text-slate-800 tabular-nums">{cell(c, row) ?? '—'}</dd>
                </div>
              ))}
            </dl>
          )}

          {actions && <div className="mt-3 border-t border-slate-100 pt-3">{cell(actions, row)}</div>}
        </li>
      ))}
    </ul>
  );
}

/**
 * Flat bordered table. columns: [{ key, label, align?: 'right', render?(row), className?, mobile?: 'badge' | 'hide' }]
 * Numbers should use align 'right' so the digits line up.
 * On phones (below md) the rows turn into cards; a table with a footer keeps the scrolling table.
 */
export default function AdminTable({ columns, rows, rowKey = 'id', footer = null, empty = 'Nothing here yet.' }) {
  return (
    <>
      {!footer && (
        <div className="md:hidden">
          <CardList columns={columns} rows={rows} rowKey={rowKey} empty={empty} />
        </div>
      )}
      <div className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${footer ? '' : 'hidden md:block'}`}>
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[640px] text-left text-base">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-500">
                {columns.map((c) => <th key={c.key} className={`px-4 py-3.5 ${c.align === 'right' ? 'text-right' : ''} ${c.key.startsWith('_') ? 'sticky right-0 bg-slate-50 ' : ''}`}>{c.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, i) => (
                <tr key={row[rowKey] ?? i} className="active:bg-slate-50">
                  {columns.map((c) => (
                    <td key={c.key} className={`px-4 py-3.5 text-slate-800 ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.key.startsWith('_') ? 'sticky right-0 bg-white shadow-[-10px_0_10px_-10px_rgba(11,27,51,0.18)] ' : ''} ${c.className ?? ''}`}>
                      {cell(c, row)}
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
    </>
  );
}

/** Edit / delete buttons for the last column of a row: icon + word, 48px, with a gap so a thumb cannot hit the wrong one. */
export function RowActions({ onEdit, onDelete, busy = false }) {
  return (
    <div className="flex justify-end gap-3">
      {onEdit && <ActionButton icon={Pencil} label="Edit" onClick={onEdit} />}
      {onDelete && <ActionButton icon={Trash2} label="Delete" tone="danger" disabled={busy} onClick={onDelete} />}
    </div>
  );
}

export const StatusPill = ({ tone = 'neutral', children }) => {
  const tones = { neutral: 'bg-slate-100 text-slate-600', success: 'bg-st-free/10 text-st-free', warn: 'bg-st-occupied-soft text-st-occupied', danger: 'bg-danger/10 text-danger' };
  return <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${tones[tone]}`}>{children}</span>;
};
