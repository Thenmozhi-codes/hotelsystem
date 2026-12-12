import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import { confirmAction } from '../../../shared/ui/touch/confirm';
import TouchSelect from '../../../shared/ui/touch/TouchSelect';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import Spinner from '../../../shared/ui/Spinner';
import { useDeleteRow, useRows, useSaveRow } from '../hooks';
import AdminTable, { RowActions } from './AdminTable';
import PageHeader from './PageHeader';

const blank = (fields) => Object.fromEntries(fields.map((f) => [f.name, (typeof f.default === 'function' ? f.default() : f.default) ?? (f.type === 'switch' ? 1 : '')]));
const toPayload = (fields, form) =>
  Object.fromEntries(fields.map((f) => [f.name, f.type === 'number' ? Number(form[f.name]) : f.type === 'select' && f.numeric ? Number(form[f.name]) : form[f.name]]));

/** A touch select; options are fixed or come from another admin list (e.g. suppliers). */
function SelectInput({ field, common, onValue }) {
  const q = useRows(field.optionsFrom ?? 'categories');
  const options = field.optionsFrom
    ? (q.data ?? []).map((r) => ({ value: r[field.valueKey ?? 'id'], label: r[field.labelKey ?? 'name'] }))
    : field.options ?? [];
  return <TouchSelect id={common.id} title={field.label} required={field.required} value={common.value} onChange={onValue} options={options} placeholder={field.placeholder ?? 'Select…'} />;
}

function FieldInput({ field, value, onChange }) {
  const common = { id: `f-${field.name}`, required: field.required, value, onChange: (e) => onChange(e.target.value) };
  if (field.type === 'select') return <SelectInput field={field} common={common} onValue={onChange} />;
  if (field.type === 'textarea') return <textarea {...common} rows={3} className={inputClass} />;
  if (field.type === 'switch') {
    return (
      <label className="flex min-h-[var(--tap)] cursor-pointer items-center gap-3 text-base text-slate-700">
        <input type="checkbox" checked={!!Number(value)} onChange={(e) => onChange(e.target.checked ? 1 : 0)} className="h-7 w-7 accent-slate-900" />
        {field.hint ?? 'Active'}
      </label>
    );
  }
  return field.type === 'number'
    ? <input {...common} type="text" inputMode="decimal" pattern="[0-9]*[.]?[0-9]*" className={inputClass} />
    : <input {...common} type={field.type ?? 'text'} className={inputClass} />;
}

function FormDialog({ config, row, onClose }) {
  const save = useSaveRow(config.resource, config.noun);
  const [form, setForm] = useState(() => (row ? Object.fromEntries(config.fields.map((f) => [f.name, row[f.name] ?? ''])) : blank(config.fields)));
  const submit = (e) => {
    e.preventDefault();
    if (save.isPending) return;
    save.mutate({ id: row?.id, payload: toPayload(config.fields, form) }, { onSuccess: onClose });
  };
  return (
    <Modal title={`${row ? 'Edit' : 'Add'} ${config.noun.toLowerCase()}`} size="md" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 p-6">
        {config.fields.map((f) => (
          <Field key={f.name} label={f.label} required={f.required} hint={f.hint && f.type !== 'switch' ? f.hint : undefined}>
            <FieldInput field={f} value={form[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} />
          </Field>
        ))}
        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{row ? 'Save changes' : `Add ${config.noun.toLowerCase()}`}</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

/**
 * A list + add/edit/delete page driven by a config:
 *   { resource, noun, title, description, columns, fields, searchKeys, emptyText }
 * columns work like AdminTable's (an Actions column is added at the end).
 */
export default function CrudPage({ config }) {
  const q = useRows(config.resource);
  const remove = useDeleteRow(config.resource, config.noun);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | row

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const all = q.data ?? [];
    return term ? all.filter((r) => config.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(term))) : all;
  }, [q.data, search, config.searchKeys]);

  const columns = [
    ...config.columns,
    { key: '_actions', label: '', align: 'right', render: (r) => (
      <RowActions
        onEdit={() => setEditing(r)}
        busy={remove.isPending && remove.variables === r.id}
        onDelete={async () => { if (await confirmAction({ title: `Delete this ${config.noun.toLowerCase()}?`, message: 'This cannot be undone.', confirmLabel: 'Delete' })) remove.mutate(r.id); }}
      />
    ) },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={config.title} description={config.description}>
        <Button icon={<Plus size={18} />} onClick={() => setEditing('new')}>Add {config.noun.toLowerCase()}</Button>
      </PageHeader>

      <label className="flex h-[var(--tap)] w-full items-center rounded-xl border border-slate-300 bg-white px-4 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-96">
        <Search size={20} className="mr-2.5 text-slate-400" aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${config.noun.toLowerCase()}`} enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-base text-slate-800 outline-none placeholder:text-slate-400" />
      </label>

      {q.isPending ? <Spinner /> : q.isError ? (
        <p className="py-12 text-center text-slate-600">Couldn't load. <button type="button" onClick={() => q.refetch()} className="font-bold text-primary underline">Retry</button></p>
      ) : (
        <AdminTable columns={columns} rows={rows} empty={config.emptyText} />
      )}

      {editing && <FormDialog key={editing === 'new' ? 'new' : editing.id} config={config} row={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
