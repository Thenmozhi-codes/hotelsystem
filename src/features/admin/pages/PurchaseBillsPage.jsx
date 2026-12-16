import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
import { confirmAction } from '../../../shared/ui/touch/confirm';
import TouchDate from '../../../shared/ui/touch/TouchDate';
import TouchSelect from '../../../shared/ui/touch/TouchSelect';
import ActionButton from '../../../shared/ui/touch/ActionButton';
import Spinner from '../../../shared/ui/Spinner';
import AdminTable, { RowActions, StatusPill } from '../components/AdminTable';
import PageHeader from '../components/PageHeader';
import { dateLabel, money, num } from '../dateRange';
import { useDeleteRow, useRows, useSaveRow } from '../hooks';

const newLine = () => ({ item_id: '', qty: '', rate: '' });
const lineAmount = (l) => (Number(l.qty) || 0) * (Number(l.rate) || 0);

function BillForm({ onClose }) {
  const suppliers = useRows('suppliers');
  const stock = useRows('inventory');
  const save = useSaveRow('purchases', 'Purchase bill');
  const [form, setForm] = useState({ supplier_id: '', bill_no: '', bill_date: format(new Date(), 'yyyy-MM-dd'), status: 'unpaid', notes: '' });
  const [lines, setLines] = useState([newLine()]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setVal = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const setLine = (i, k, v) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const total = lines.reduce((t, l) => t + lineAmount(l), 0);
  const filled = lines.filter((l) => l.item_id && Number(l.qty) > 0 && Number(l.rate) >= 0 && l.rate !== '');
  const unitOf = (id) => (stock.data ?? []).find((s) => s.id === Number(id))?.unit ?? '';

  const submit = (e) => {
    e.preventDefault();
    if (save.isPending || filled.length === 0) return;
    save.mutate({ payload: { ...form, supplier_id: Number(form.supplier_id), items: filled.map((l) => ({ item_id: Number(l.item_id), qty: Number(l.qty), rate: Number(l.rate) })) } }, { onSuccess: onClose });
  };

  return (
    <Modal title="New purchase bill" description="Stock is added when you save." size="xl" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Supplier" required>
            <TouchSelect title="Supplier" required value={form.supplier_id} onChange={setVal('supplier_id')} options={(suppliers.data ?? []).map((s) => ({ value: s.id, label: s.name }))} />
          </Field>
          <Field label="Bill date" required><TouchDate title="Bill date" value={form.bill_date} onChange={setVal('bill_date')} /></Field>
          <Field label="Bill number" hint="optional"><input value={form.bill_no} onChange={set('bill_no')} placeholder="Auto" className={inputClass} /></Field>
          <Field label="Payment">
            <TouchSelect title="Payment" value={form.status} onChange={setVal('status')} options={[{ value: 'unpaid', label: 'Unpaid' }, { value: 'paid', label: 'Paid' }]} />
          </Field>
        </div>

        <div>
          <p className="mb-2 text-[15px] font-medium text-slate-700">Items</p>
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-2xl border border-slate-200 p-3 md:grid-cols-[minmax(0,1fr)_6rem_6rem_6.5rem_auto] md:border-0 md:p-0">
                <TouchSelect title="Item" placeholder="Item…" className="col-span-2 md:col-span-1" value={l.item_id} onChange={(v) => setLine(i, 'item_id', v)} options={(stock.data ?? []).map((s) => ({ value: s.id, label: `${s.name} (${s.unit})` }))} />
                <input aria-label={`Quantity ${unitOf(l.item_id)}`} type="text" inputMode="decimal" placeholder={`Qty ${unitOf(l.item_id)}`.trim()} value={l.qty} onChange={(e) => setLine(i, 'qty', e.target.value)} className={`${inputClass} px-2 tabular-nums`} />
                <input aria-label="Rate" type="text" inputMode="decimal" placeholder="Rate" value={l.rate} onChange={(e) => setLine(i, 'rate', e.target.value)} className={`${inputClass} px-2 tabular-nums`} />
                <span className="text-right text-base font-semibold tabular-nums text-slate-900">{money(lineAmount(l))}</span>
                <button type="button" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="flex h-[var(--tap)] w-[var(--tap)] cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-danger transition-colors active:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={20} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setLines((ls) => [...ls, newLine()])} className="mt-3 flex h-[var(--tap)] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 text-base font-semibold text-slate-800 transition-colors active:bg-slate-100"><Plus size={18} /> Add item</button>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
          <span className="text-base text-slate-600">Bill total</span>
          <span className="text-2xl font-semibold tabular-nums text-slate-900">{money(total)}</span>
        </div>

        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending} disabled={filled.length === 0 || !form.supplier_id}>Save bill</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

function BillView({ bill, onClose }) {
  return (
    <Modal title={`Bill ${bill.bill_no}`} description={`${bill.supplier_name} · ${dateLabel(bill.bill_date)}`} size="lg" onClose={onClose}>
      <div className="p-4 sm:p-6">
        <ul className="divide-y divide-dashed divide-slate-200 text-base">
          {bill.items.map((l, i) => (
            <li key={i} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="min-w-0 flex-1 text-slate-800">{l.item_name}<span className="ml-2 text-sm tabular-nums text-slate-500">{num(l.qty)} × {money(l.rate)}</span></span>
              <span className="font-semibold tabular-nums text-slate-900">{money(l.amount)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
          <StatusPill tone={bill.status === 'paid' ? 'success' : 'warn'}>{bill.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusPill>
          <span className="text-2xl font-semibold tabular-nums text-slate-900">{money(bill.total)}</span>
        </div>
        <ModalFooter><Button variant="secondary" onClick={onClose}>Close</Button></ModalFooter>
      </div>
    </Modal>
  );
}

export default function PurchaseBillsPage() {
  const q = useRows('purchases');
  const remove = useDeleteRow('purchases', 'Purchase bill');
  const markPaid = useSaveRow('purchases', 'Purchase bill');
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null); // 'new' | bill

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const all = q.data ?? [];
    return term ? all.filter((b) => `${b.bill_no} ${b.supplier_name}`.toLowerCase().includes(term)) : all;
  }, [q.data, search]);

  const columns = [
    { key: 'bill_no', label: 'Bill no.', className: 'font-semibold tabular-nums' },
    { key: 'bill_date', label: 'Date', render: (b) => dateLabel(b.bill_date) },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'items', label: 'Items', align: 'right', render: (b) => b.items.length },
    { key: 'total', label: 'Total', align: 'right', render: (b) => <span className="font-semibold">{money(b.total)}</span> },
    { key: 'status', label: 'Payment', mobile: 'badge', render: (b) => <StatusPill tone={b.status === 'paid' ? 'success' : 'warn'}>{b.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusPill> },
    { key: '_a', label: '', align: 'right', render: (b) => (
      <div className="flex items-center justify-end gap-3">
        {b.status !== 'paid' && <ActionButton icon={CheckCircle2} label="Mark paid" tone="primary" onClick={() => markPaid.mutate({ id: b.id, payload: { status: 'paid' } })} />}
        <ActionButton icon={Eye} label="View" onClick={() => setDialog(b)} />
        <RowActions busy={remove.isPending && remove.variables === b.id} onDelete={async () => { if (await confirmAction({ title: 'Delete this bill?', message: 'The stock it added will go too.', confirmLabel: 'Delete' })) remove.mutate(b.id); }} />
      </div>
    ) },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase bills" description="Bills from your suppliers. Saving a bill adds the items to stock.">
        <Button icon={<Plus size={18} />} onClick={() => setDialog('new')}>New purchase bill</Button>
      </PageHeader>
      <label className="flex h-[var(--tap)] w-full items-center rounded-xl border border-slate-300 bg-white px-4 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-96">
        <Search size={20} className="mr-2.5 text-slate-400" aria-hidden="true" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bill or supplier" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-base text-slate-800 outline-none placeholder:text-slate-400" />
      </label>
      {q.isPending ? <Spinner /> : <AdminTable columns={columns} rows={rows} empty="No purchase bills yet." />}
      {dialog === 'new' && <BillForm onClose={() => setDialog(null)} />}
      {dialog && dialog !== 'new' && <BillView bill={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}
