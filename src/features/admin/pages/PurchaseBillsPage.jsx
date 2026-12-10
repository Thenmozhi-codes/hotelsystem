import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Plus, Search, Trash2 } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import Field, { inputClass } from '../../../shared/ui/Field';
import Modal, { ModalFooter } from '../../../shared/ui/Modal';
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
      <form onSubmit={submit} className="space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Supplier" required>
            <select required value={form.supplier_id} onChange={set('supplier_id')} className={inputClass}>
              <option value="">Select…</option>
              {(suppliers.data ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Bill date" required><input type="date" required value={form.bill_date} onChange={set('bill_date')} className={inputClass} /></Field>
          <Field label="Bill number" hint="optional"><input value={form.bill_no} onChange={set('bill_no')} placeholder="Auto" className={inputClass} /></Field>
          <Field label="Payment">
            <select value={form.status} onChange={set('status')} className={inputClass}>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
            </select>
          </Field>
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Items</p>
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_5.5rem_5.5rem_5.5rem_2.75rem] items-center gap-2">
                <select aria-label="Item" value={l.item_id} onChange={(e) => setLine(i, 'item_id', e.target.value)} className={inputClass}>
                  <option value="">Item…</option>
                  {(stock.data ?? []).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.unit})</option>)}
                </select>
                <input aria-label={`Quantity ${unitOf(l.item_id)}`} type="number" min="0" step="any" placeholder={`Qty ${unitOf(l.item_id)}`.trim()} value={l.qty} onChange={(e) => setLine(i, 'qty', e.target.value)} className={`${inputClass} px-2 tabular-nums`} />
                <input aria-label="Rate" type="number" min="0" step="any" placeholder="Rate" value={l.rate} onChange={(e) => setLine(i, 'rate', e.target.value)} className={`${inputClass} px-2 tabular-nums`} />
                <span className="text-right text-sm font-semibold tabular-nums text-slate-900">{money(lineAmount(l))}</span>
                <button type="button" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={18} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setLines((ls) => [...ls, newLine()])} className="mt-2 flex h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"><Plus size={16} /> Add item</button>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">Bill total</span>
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
      <div className="p-6">
        <ul className="divide-y divide-dashed divide-slate-200 text-[15px]">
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
    { key: 'status', label: 'Payment', render: (b) => <StatusPill tone={b.status === 'paid' ? 'success' : 'warn'}>{b.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusPill> },
    { key: '_a', label: '', align: 'right', render: (b) => (
      <div className="flex items-center justify-end gap-1">
        {b.status !== 'paid' && <button type="button" onClick={() => markPaid.mutate({ id: b.id, payload: { status: 'paid' } })} className="h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Mark paid</button>}
        <button type="button" onClick={() => setDialog(b)} className="h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">View</button>
        <RowActions busy={remove.isPending && remove.variables === b.id} onDelete={() => { if (window.confirm('Delete this bill? The stock it added will go too.')) remove.mutate(b.id); }} />
      </div>
    ) },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Purchase bills" description="Bills from your suppliers. Saving a bill adds the items to stock.">
        <Button icon={<Plus size={18} />} onClick={() => setDialog('new')}>New purchase bill</Button>
      </PageHeader>
      <label className="flex h-11 w-full items-center rounded-lg border border-slate-200 bg-white px-3.5 transition focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-accent/30 sm:w-80">
        <Search size={17} className="mr-2 text-slate-400" aria-hidden="true" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bill or supplier" className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
      </label>
      {q.isPending ? <Spinner /> : <AdminTable columns={columns} rows={rows} empty="No purchase bills yet." />}
      {dialog === 'new' && <BillForm onClose={() => setDialog(null)} />}
      {dialog && dialog !== 'new' && <BillView bill={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}
