import friedriceImg from '../assets/demo/friedrice.svg';
import paneer_masalaImg from '../assets/demo/paneer_masala.svg';
import chicken_curryImg from '../assets/demo/chicken_curry.svg';
import dosaImg from '../assets/demo/dosa.svg';
import idliImg from '../assets/demo/idli.svg';
import mealsImg from '../assets/demo/meals.webp';
import biryaniImg from '../assets/demo/biryani.webp';
import curryImg from '../assets/demo/curry.webp';
import vadaImg from '../assets/demo/vada.webp';
import samosaImg from '../assets/demo/samosa.webp';
import pakodaImg from '../assets/demo/pakoda.webp';
import chickenImg from '../assets/demo/chicken.webp';
// Frontend-only mode: fake API + socket. Data resets on page refresh.
const now = () => new Date().toISOString();
let seq = 100;
const id = () => ++seq;

const categories = ['Starters', 'Main Course', 'Beverages'].map((name, i) => ({ id: i + 1, name, display_order: i + 1, is_active: 1 }));
const menu = [['Paneer Tikka', 1, 220, 'veg'], ['Chicken 65', 1, 240, 'non_veg'], ['Veg Meals', 2, 150, 'veg'], ['Chicken Biryani', 2, 260, 'non_veg'], ['Filter Coffee', 3, 40, 'veg'], ['Lime Soda', 3, 60, 'veg']]
  .map(([item_name, category_id, price, food_type], i) => ({ id: i + 1, item_name, item_code: `M${i + 1}`, category_id, category_name: categories[category_id - 1].name, price, dine_in_price: price, takeaway_price: price, food_type, gst_percentage: 5, image: null, is_available: 1, is_active: 1 }));
const tables = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, table_no: `T${i + 1}`, capacity: 4, status: 'available', current_order_id: null, floor: 'Ground', is_active: 1, active_sessions: 0 }));
const orders = [], kots = [], invoices = [], customers = [], printers = [];
const roles = ['admin', 'server', 'kitchen', 'cashier'].map((name, i) => ({ id: i + 1, name, display_name: name[0].toUpperCase() + name.slice(1) }));
const users = roles.map((r) => ({ id: r.id, username: r.name, full_name: `Demo ${r.display_name}`, role_id: r.id, role_name: r.name, role_display_name: r.display_name, is_active: 1 }));
const settings = { restaurant_name: 'Demo Restaurant', restaurant_gstin: '33ABCDE1234F1Z5', restaurant_address: 'Chennai', restaurant_phone: '9000000000', currency_symbol: '₹', invoice_footer: 'Thank you!' };

const find = (list, x) => list.find((r) => r.id === Number(x));
const open = () => orders.filter((o) => ['active', 'billing'].includes(o.status));

function addItems(order, items = []) {
  items.forEach((it) => {
    const m = find(menu, it.menu_item_id);
    const rate = Number((order.order_type === 'takeaway' ? m.takeaway_price : m.dine_in_price) ?? m.price);
    order.items.push({ id: id(), order_id: order.id, menu_item_id: m.id, category_id: m.category_id, item_name: m.item_name, quantity: it.quantity, unit_price: rate, total_price: rate * it.quantity, gst_percentage: 5, special_instructions: it.special_instructions || null, status: 'ordered', kot_id: null });
  });
  total(order);
}
function total(o) {
  o.subtotal = o.items.filter((i) => i.status !== 'cancelled').reduce((s, i) => s + i.total_price, 0);
  o.tax_amount = o.subtotal * 0.05;
  o.grand_total = o.total_amount = Math.round(o.subtotal + o.tax_amount);
}

export function handle(method, url, body, params) {
  const [res, a, b, c, d] = url.split('?')[0].split('/').filter(Boolean);
  const crud = (list) => {
    if (method === 'get') return a ? find(list, a) : list;
    if (method === 'post') { const row = { id: id(), is_active: 1, created_at: now(), ...body }; list.push(row); return row; }
    if (method === 'delete') return list.splice(list.indexOf(find(list, a)), 1)[0];
    const row = find(list, a);
    if (b === 'toggle-status') row.is_active = row.is_active ? 0 : 1; else Object.assign(row, body);
    return row;
  };

  if (res === 'auth') {
    // demo passcodes: 1111 admin, 2222 server, 3333 kitchen, 4444 cashier
    const codes = { 1111: 'admin', 2222: 'server', 3333: 'kitchen', 4444: 'cashier' };
    const name = url.includes('passcode') ? codes[body.passcode] : body?.username?.trim().toLowerCase();
    const u = users.find((x) => x.username === name);
    if (url.includes('login') && !u) throw new Error('invalid-login');
    return { accessToken: 'demo', user: { id: u.id, username: u.username, fullName: u.full_name, roleId: u.role_id, roleName: u.role_name, roleDisplayName: u.role_display_name, permissions: [] } };
  }
  if (res === 'categories') return a === 'active' ? categories : crud(categories);
  if (res === 'menu-items') return a === 'active' ? menu.filter((m) => m.is_active) : crud(menu);
  if (res === 'tables') return crud(tables);
  if (res === 'customers') return crud(customers);
  if (res === 'printers') return a === 'test' ? {} : crud(printers);
  if (res === 'users') return a === 'roles' ? roles : crud(users);
  if (res === 'settings') return method === 'put' ? Object.assign(settings, body.settings) : settings;

  if (res === 'orders') {
    if (a === 'active') return open();
    if (method === 'get') return a ? find(orders, a) : orders;
    if (!a) {
      const t = find(tables, body.table_id);
      const o = { id: id(), order_number: `ORD-${seq}`, order_type: 'dine_in', status: 'active', created_at: now(), ...body, table_no: t?.table_no, waiter_name: 'Demo Server', items: [], kots: [] };
      addItems(o, body.items);
      orders.push(o);
      if (t) Object.assign(t, { status: 'occupied', current_order_id: o.id, active_sessions: 1 });
      return o;
    }
    const o = find(orders, a);
    const freeTable = (order) => {
      const t = find(tables, order.table_id);
      if (t && !open().some((x) => x.table_id === t.id)) Object.assign(t, { status: 'available', current_order_id: null, active_sessions: 0 });
    };
    if (method === 'post' && b === 'merge') {
      const src = find(orders, body.source_order_id);
      src.items.forEach((i) => { i.order_id = o.id; });
      o.items.push(...src.items);
      src.items = [];
      src.status = 'merged';
      total(src); total(o);
      freeTable(src);
      return o;
    }
    if (method === 'post' && b === 'split') {
      const moved = o.items.filter((i) => body.order_item_ids.includes(i.id));
      const n = { ...o, id: id(), order_number: `ORD-${seq}`, status: 'active', created_at: now(), items: moved, kots: [], invoice: null, invoice_id: null };
      moved.forEach((i) => { i.order_id = n.id; });
      o.items = o.items.filter((i) => !body.order_item_ids.includes(i.id));
      total(o); total(n);
      orders.push(n);
      return n;
    }
    if (method === 'post') addItems(o, body.items);
    if (method === 'delete') o.items = o.items.filter((i) => i.id !== Number(c));
    if (method === 'patch') { const i = find(o.items, c); i.unit_price = Number(body.new_price); i.total_price = i.unit_price * i.quantity; }
    total(o);
    return o;
  }

  if (res === 'kots') {
    if (method === 'get') return kots.filter((k) => k.status !== 'served');
    if (method === 'post') {
      const o = find(orders, body.order_id);
      const picked = o.items.filter((i) => !i.kot_id && (!body.order_item_ids || body.order_item_ids.includes(i.id)));
      const k = { id: id(), kot_number: `KOT-${seq}`, order_id: o.id, order_number: o.order_number, table_id: o.table_id, table_no: o.table_no, waiter_name: o.waiter_name, status: 'pending', created_at: now() };
      k.items = picked.map((i) => { i.kot_id = k.id; return { ...i, id: id(), kot_id: k.id, order_item_id: i.id, status: 'pending' }; });
      kots.push(k); o.kots.push(k);
      return k;
    }
    const k = find(kots, a);
    const targets = b === 'items' ? [find(k.items, c)] : [k, ...k.items];
    targets.forEach((x) => { x.status = body.status; });
    if (b === 'items' && k.items.every((i) => i.status === body.status)) k.status = body.status;
    const o = find(orders, k.order_id);
    k.items.forEach((ki) => { const i = find(o.items, ki.order_item_id); if (i) i.status = ki.status === 'pending' ? 'ordered' : ki.status; });
    return k;
  }

  if (res === 'billing') {
    if (a === 'generate') {
      const o = find(orders, body.order_id);
      const gst = body.invoice_type === 'gst';
      const tax = gst ? o.subtotal * 0.05 : 0;
      const off = body.discount_type === 'percentage' ? (o.subtotal * body.discount_value) / 100 : body.discount_value || 0;
      const old = invoices.findIndex((i) => i.order_id === o.id);
      if (old > -1) invoices.splice(old, 1);
      const inv = { id: id(), invoice_number: `INV-${seq}`, order_id: o.id, order_number: o.order_number, table_no: o.table_no, order_type: o.order_type, invoice_type: body.invoice_type, subtotal: o.subtotal, cgst_amount: tax / 2, sgst_amount: tax / 2, total_tax: tax, discount_amount: off, service_charge: 0, round_off: 0, grand_total: Math.round(o.subtotal + tax - off), paid_amount: 0, payment_status: 'unpaid', items: o.items, payments: [], created_at: now() };
      invoices.push(inv); o.status = 'billing'; o.invoice = inv; o.invoice_id = inv.id;
      return inv;
    }
    if (a === 'payment') {
      const inv = find(invoices, body.invoice_id);
      inv.payments.push({ id: id(), payment_mode: body.payment_mode, amount: Number(body.amount), created_at: now() });
      inv.paid_amount += Number(body.amount);
      if (inv.paid_amount >= inv.grand_total) {
        inv.payment_status = 'paid';
        const o = find(orders, inv.order_id); o.status = 'completed';
        const t = find(tables, o.table_id);
        if (t && !open().some((x) => x.table_id === t.id)) Object.assign(t, { status: 'available', current_order_id: null, active_sessions: 0 });
      } else inv.payment_status = 'partial';
      return inv;
    }
    return a === 'invoice' ? find(invoices, b) : invoices;
  }

  if (res === 'reports' && a === 'dashboard-stats') {
    return { todaySales: invoices.reduce((s, i) => s + i.grand_total, 26150), invoiceCount: invoices.length + 42, activeOrders: open().length, occupiedTables: tables.filter((t) => t.status === 'occupied').length, pendingKots: kots.filter((k) => ['pending', 'preparing'].includes(k.status)).length, salesSplit: [{ invoice_type: 'gst', total: 19800 }, { invoice_type: 'non_gst', total: 6350 }] };
  }
  // SAMPLE numbers so the demo chart is not empty
  if (a === 'hourly-sales') return [[9, 850], [10, 1400], [11, 1900], [12, 4200], [13, 5600], [14, 3100], [15, 1200], [16, 1700], [17, 2300], [18, 3900]].map(([hour, total_sales]) => ({ hour, total_sales }));
  return []; // remaining reports: empty state
}

const ack = (event, x) => {
  if (event === 'stockout:toggle') { const m = find(menu, x); m.is_available = m.is_available ? 0 : 1; }
  return { success: true };
};
export const mockSocket = {
  id: 'mock',
  on() {}, off() {}, onAny() {}, offAny() {}, disconnect() {},
  io: { on() {}, off() {} },
  emit(event, x, cb) { cb?.(ack(event, x)); },
  timeout: () => ({ emit: (event, x, cb) => cb?.(null, ack(event, x)) }),
};

// Demo dishes with photos (replace with real ones)
const demo = [[mealsImg, 'Egg Meals'], [chickenImg, 'Chicken Fry'], [curryImg, 'Veg Curry'], [biryaniImg, 'Chicken Biryani'], [vadaImg, 'Medu Vada'], [samosaImg, 'Samosa']];
menu.forEach((m, i) => { m.demoImage = demo[i][0]; m.item_name = demo[i][1]; });
menu.push({ ...menu[4], id: 7, item_code: 'M7', item_name: 'Veg Pakoda', demoImage: pakodaImg });
[['Snacks', [5, 6, 7]]].forEach(([name, ids]) => {
  categories[2].name = name;
  ids.forEach((x) => Object.assign(find(menu, x), { category_id: 3, category_name: name, food_type: 'veg' }));
});

// More demo dishes with illustrated pictures (swap for real photos by setting `image` on the real menu items)
const moreCats = [[4, 'Tiffin']];
moreCats.forEach(([cid, name]) => categories.push({ id: cid, name, display_order: cid, is_active: 1 }));
[
  ['Veg Fried Rice', 2, 170, 'veg', friedriceImg],
  ['Paneer Butter Masala', 2, 230, 'veg', paneer_masalaImg],
  ['Chicken Curry', 2, 260, 'non_veg', chicken_curryImg],
  ['Masala Dosa', 4, 90, 'veg', dosaImg],
  ['Idli (3 pcs)', 4, 60, 'veg', idliImg],
].forEach(([item_name, category_id, price, food_type, demoImage]) => {
  const n = menu.length + 1;
  menu.push({ id: n, item_name, item_code: `M${n}`, category_id, category_name: categories.find((c) => c.id === category_id).name, price, dine_in_price: price, takeaway_price: price, food_type, gst_percentage: 5, image: null, demoImage, is_available: 1, is_active: 1 });
});

// Demo floor: zones, seats and a few live tables
tables.length = 0;
[['AC Hall', 'A', [4, 4, 2, 6, 4, 8, 2, 4, 4, 6, 2, 4, 6, 4]], ['Non-AC Hall', 'N', [4, 2, 4, 4, 6, 4, 2, 4, 4, 6, 4, 2]], ['Garden', 'G', [2, 4, 4, 6, 2, 4, 4, 6, 8, 4]]].forEach(([floor, code, seats]) => {
  seats.forEach((capacity, i) => tables.push({ id: tables.length + 1, table_no: `${code}${i + 1}`, capacity, floor, status: 'available', current_order_id: null, is_active: 1, active_sessions: 0 }));
});
[[2, 12, 'occupied'], [4, 42, 'occupied'], [8, 18, 'ready'], [11, 35, 'bill'], [14, 8, 'occupied']].forEach(([tableId, mins, kind]) => {
  const o = handle('post', '/orders', { table_id: tableId, order_type: 'dine_in', items: [{ menu_item_id: 4, quantity: 2 }, { menu_item_id: 6, quantity: 2 }] });
  o.created_at = new Date(Date.now() - mins * 60000).toISOString();
  if (kind === 'ready') o.items.forEach((i) => { i.status = 'ready'; });
  if (kind === 'bill') o.status = 'billing';
});

// Demo kitchen tickets
orders.slice(0, 3).forEach((o, i) => {
  o.items.forEach((it, n) => { it.special_instructions = n === 0 ? ['Extra Spicy, No Onion', '', 'Less Spicy'][i] : null; });
  const k = handle('post', '/kots', { order_id: o.id });
  k.created_at = o.created_at;
  if (i === 2) handle('put', `/kots/${k.id}/status`, { status: 'preparing' });
});
