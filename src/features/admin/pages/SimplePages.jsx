import { format } from 'date-fns';
import CrudPage from '../components/CrudPage';
import { StatusPill } from '../components/AdminTable';
import { dateLabel, money, num } from '../dateRange';

const today = () => format(new Date(), 'yyyy-MM-dd');
const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'pack'].map((u) => ({ value: u, label: u }));
const activePill = (r) => <StatusPill tone={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Active' : 'Inactive'}</StatusPill>;

const SUPPLIERS = {
  resource: 'suppliers', noun: 'Supplier', title: 'Suppliers', description: 'The people you buy stock from.',
  searchKeys: ['name', 'phone', 'gstin'], emptyText: 'No suppliers yet.',
  columns: [
    { key: 'name', label: 'Supplier', className: 'font-semibold' },
    { key: 'phone', label: 'Phone', className: 'tabular-nums' },
    { key: 'gstin', label: 'GSTIN', className: 'tabular-nums' },
    { key: 'address', label: 'Address' },
    { key: 'is_active', label: 'Status', render: activePill },
  ],
  fields: [
    { name: 'name', label: 'Supplier name', required: true },
    { name: 'phone', label: 'Phone', required: true },
    { name: 'gstin', label: 'GSTIN', hint: 'optional' },
    { name: 'address', label: 'Address', type: 'textarea' },
    { name: 'is_active', label: 'Status', type: 'switch', hint: 'Active' },
  ],
};

const ADDONS = {
  resource: 'addons', noun: 'Add-on', title: 'Add-ons', description: 'Extras a guest can add to a dish, like extra cheese or a side.',
  searchKeys: ['name'], emptyText: 'No add-ons yet.',
  columns: [
    { key: 'name', label: 'Add-on', className: 'font-semibold' },
    { key: 'price', label: 'Price', align: 'right', render: (r) => money(r.price) },
    { key: 'is_active', label: 'Status', render: activePill },
  ],
  fields: [
    { name: 'name', label: 'Add-on name', required: true },
    { name: 'price', label: 'Price (₹)', type: 'number', required: true },
    { name: 'is_active', label: 'Status', type: 'switch', hint: 'Active' },
  ],
};

const INVENTORY = {
  resource: 'inventory', noun: 'Stock item', title: 'Inventory register', description: 'Raw material stock. Purchases add to it, purchase returns and usage take from it.',
  searchKeys: ['name'], emptyText: 'No stock items yet.',
  columns: [
    { key: 'name', label: 'Item', className: 'font-semibold' },
    { key: 'unit', label: 'Unit' },
    { key: 'opening_qty', label: 'Opening', align: 'right', render: (r) => num(r.opening_qty) },
    { key: 'purchased_qty', label: 'Purchased', align: 'right', render: (r) => num(r.purchased_qty) },
    { key: 'returned_qty', label: 'Returned', align: 'right', render: (r) => num(r.returned_qty) },
    { key: 'used_qty', label: 'Used', align: 'right', render: (r) => num(r.used_qty) },
    { key: 'balance', label: 'Balance', align: 'right', render: (r) => <span className="font-semibold text-slate-900">{num(r.balance)}</span> },
    { key: 'status', label: 'Level', render: (r) => (r.balance <= r.min_qty ? <StatusPill tone="danger">Low stock</StatusPill> : <StatusPill tone="success">OK</StatusPill>) },
  ],
  fields: [
    { name: 'name', label: 'Item name', required: true },
    { name: 'unit', label: 'Unit', type: 'select', options: UNITS, required: true },
    { name: 'opening_qty', label: 'Opening quantity', type: 'number', required: true, default: 0 },
    { name: 'used_qty', label: 'Used so far', type: 'number', required: true, default: 0 },
    { name: 'min_qty', label: 'Low stock level', type: 'number', required: true, default: 0, hint: 'warns at or below this' },
  ],
};

const RETURNS = {
  resource: 'purchase-returns', noun: 'Return', title: 'Purchase return', description: 'Goods sent back to a supplier. Returned quantity comes off your stock.',
  searchKeys: ['return_no', 'supplier_name', 'item_name', 'reason'], emptyText: 'No purchase returns yet.',
  columns: [
    { key: 'return_no', label: 'Return no.', className: 'font-semibold tabular-nums' },
    { key: 'return_date', label: 'Date', render: (r) => dateLabel(r.return_date) },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'item_name', label: 'Item' },
    { key: 'qty', label: 'Qty', align: 'right', render: (r) => num(r.qty) },
    { key: 'amount', label: 'Amount', align: 'right', render: (r) => money(r.amount) },
    { key: 'reason', label: 'Reason' },
  ],
  fields: [
    { name: 'supplier_id', label: 'Supplier', type: 'select', optionsFrom: 'suppliers', numeric: true, required: true },
    { name: 'item_id', label: 'Item', type: 'select', optionsFrom: 'inventory', numeric: true, required: true },
    { name: 'qty', label: 'Quantity', type: 'number', required: true },
    { name: 'rate', label: 'Rate (₹)', type: 'number', required: true },
    { name: 'return_date', label: 'Date', type: 'date', required: true, default: today },
    { name: 'reason', label: 'Reason', type: 'textarea' },
  ],
};

export const SupplierPage = () => <CrudPage config={SUPPLIERS} />;
export const AddonPage = () => <CrudPage config={ADDONS} />;
export const InventoryRegisterPage = () => <CrudPage config={INVENTORY} />;
export const PurchaseReturnPage = () => <CrudPage config={RETURNS} />;
