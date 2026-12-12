import { Pencil, Trash2 } from 'lucide-react';
import ActionButton from '../../../shared/ui/touch/ActionButton';

/**
 * Flat bordered table. columns: [{ key, label, align?: 'right', render?(row), className? }]
 * Numbers should use align 'right' so the digits line up.
 */
export default function AdminTable({ columns, rows, rowKey = 'id', footer = null, empty = 'Nothing here yet.' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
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
