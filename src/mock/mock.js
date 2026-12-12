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
// Takeaway tokens: T1, T2... restart every day. A paid order's number is never reused the same day.
const nextToken = () => {
  const today = new Date().toDateString();
  return 1 + Math.max(0, ...orders.filter((o) => new Date(o.created_at).toDateString() === today).map((o) => o.token_no || 0));
};

const categories = ['Starters', 'Main Course', 'Beverages'].map((name, i) => ({ id: i + 1, name, display_order: i + 1, is_active: 1 }));
const menu = [['Paneer Tikka', 1, 220, 'veg'], ['Chicken 65', 1, 240, 'non_veg'], ['Veg Meals', 2, 150, 'veg'], ['Chicken Biryani', 2, 260, 'non_veg'], ['Filter Coffee', 3, 40, 'veg'], ['Lime Soda', 3, 60, 'veg']]
  .map(([item_name, category_id, price, food_type], i) => ({ id: i + 1, item_name, item_code: `M${i + 1}`, category_id, category_name: categories[category_id - 1].name, price, dine_in_price: price, takeaway_price: price, food_type, gst_percentage: 5, image: null, is_available: 1, is_active: 1 }));
const tables = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, table_no: `T${i + 1}`, capacity: 4, status: 'available', current_order_id: null, floor: 'Ground', is_active: 1, active_sessions: 0 }));
const orders = [], kots = [], invoices = [], customers = [], printers = [];
const roles = ['admin', 'server', 'kitchen', 'cashier'].map((name, i) => ({ id: i + 1, name, display_name: name[0].toUpperCase() + name.slice(1) }));
const users = roles.map((r) => ({ id: r.id, username: r.name, full_name: `Demo ${r.display_name}`, role_id: r.id, role_name: r.name, role_display_name: r.display_name, is_active: 1 }));
// Admin demo data: purchase, inventory, suppliers, add-ons. Replace with the real API later.
const suppliers = [
  ['Fresh Veg Traders', '9840011122', '33AAACF1234A1Z1', 'Koyambedu, Chennai'],
  ['Annapoorna Provisions', '9840033344', '33AAACA5678B1Z2', 'Mint Street, Chennai'],
  ['Sri Murugan Dairy', '9840055566', '33AAACS9012C1Z3', 'Ambattur, Chennai'],
].map(([name, phone, gstin, address], i) => ({ id: i + 1, name, phone, gstin, address, is_active: 1 }));
const inventory = [
  ['Basmati rice', 'kg', 40, 8, 15], ['Chicken', 'kg', 25, 6, 10], ['Onion', 'kg', 30, 12, 15], ['Tomato', 'kg', 20, 6, 8],
  ['Cooking oil', 'L', 30, 10, 12], ['Milk', 'L', 20, 4, 10], ['Paneer', 'kg', 10, 2, 4], ['Wheat flour', 'kg', 35, 9, 12],
].map(([name, unit, opening_qty, used_qty, min_qty], i) => ({ id: i + 1, name, unit, opening_qty, used_qty, min_qty, is_active: 1 }));
const dayAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const purchases = [
  [1, dayAgo(1), 'paid', [[1, 25, 92], [3, 20, 28]]],
  [2, dayAgo(3), 'unpaid', [[5, 20, 118], [8, 30, 41]]],
  [3, dayAgo(5), 'paid', [[6, 15, 52], [7, 6, 310]]],
  [1, dayAgo(8), 'paid', [[2, 20, 205], [4, 12, 34]]],
].map(([supplier_id, bill_date, status, lines], i) => ({
  id: 200 + i, bill_no: `PB-${1001 + i}`, supplier_id, supplier_name: suppliers[supplier_id - 1].name, bill_date, status, notes: '',
  items: lines.map(([item_id, qty, rate]) => ({ item_id, item_name: inventory[item_id - 1].name, qty, rate, amount: qty * rate })),
  total: lines.reduce((t, [, qty, rate]) => t + qty * rate, 0),
}));
const purchaseReturns = [{ id: 300, return_no: 'PR-501', supplier_id: 1, supplier_name: suppliers[0].name, item_id: 3, item_name: 'Onion', qty: 3, rate: 28, amount: 84, return_date: dayAgo(2), reason: 'Spoiled stock' }];
const addons = [['Extra cheese', 30], ['Extra gravy', 20], ['Raita', 25], ['Fried egg', 15], ['Sambar', 0], ['Chutney', 0]].map(([name, price], i) => ({ id: i + 1, name, price, category_id: '', is_active: 1 }));
const settings = { restaurant_name: 'Demo Restaurant', restaurant_gstin: '33ABCDE1234F1Z5', restaurant_address: 'Chennai', restaurant_phone: '9000000000', currency_symbol: '₹', invoice_footer: 'Thank you!' };

const find = (list, x) => list.find((r) => r.id === Number(x));
const open = () => orders.filter((o) => ['active', 'billing'].includes(o.status));

function addItems(order, items = []) {
  items.forEach((it) => {
    if (it.addon_id) {
      const a = find(addons, it.addon_id);
      order.items.push({ id: id(), order_id: order.id, menu_item_id: null, addon_id: a.id, item_name: it.item_name, quantity: it.quantity, unit_price: a.price, total_price: a.price * it.quantity, gst_percentage: 5, special_instructions: null, status: 'ordered', kot_id: null });
      return;
    }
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
  if (res === 'suppliers') return crud(suppliers);
  if (res === 'addons') return crud(addons);
  if (res === 'inventory') {
    const sum = (list, itemId, pick) => list.reduce((t, r) => t + pick(r).filter((l) => l.item_id === itemId).reduce((x, l) => x + Number(l.qty), 0), 0);
    if (method === 'get' && !a) {
      return inventory.map((i) => {
        const purchased_qty = sum(purchases, i.id, (r) => r.items);
        const returned_qty = sum(purchaseReturns, i.id, (r) => [r]);
        return { ...i, purchased_qty, returned_qty, balance: Number(i.opening_qty) + purchased_qty - returned_qty - Number(i.used_qty) };
      });
    }
    return crud(inventory);
  }
  if (res === 'purchases') {
    if (method === 'post') {
      const items = body.items.map((l) => ({ ...l, item_name: find(inventory, l.item_id).name, amount: Number(l.qty) * Number(l.rate) }));
      const row = { id: id(), bill_no: body.bill_no || `PB-${1001 + purchases.length}`, supplier_id: Number(body.supplier_id), supplier_name: find(suppliers, body.supplier_id).name, bill_date: body.bill_date, status: body.status, notes: body.notes || '', items, total: items.reduce((t, l) => t + l.amount, 0) };
      purchases.unshift(row);
      return row;
    }
    return crud(purchases);
  }
  if (res === 'purchase-returns') {
    if (method === 'post') {
      const row = { id: id(), return_no: `PR-${501 + purchaseReturns.length}`, ...body, supplier_id: Number(body.supplier_id), item_id: Number(body.item_id), supplier_name: find(suppliers, body.supplier_id).name, item_name: find(inventory, body.item_id).name, amount: Number(body.qty) * Number(body.rate) };
      purchaseReturns.unshift(row);
      return row;
    }
    return crud(purchaseReturns);
  }
  if (res === 'users') return a === 'roles' ? roles : crud(users);
  if (res === 'settings') return method === 'put' ? Object.assign(settings, body.settings) : settings;

  if (res === 'orders') {
    if (a === 'active') return open();
    if (method === 'get') return a ? find(orders, a) : orders;
    if (!a) {
      const t = find(tables, body.table_id);
      const o = { id: id(), order_number: `ORD-${seq}`, order_type: 'dine_in', status: 'active', created_at: now(), ...body, table_no: t?.table_no, waiter_name: 'Demo Server', items: [], kots: [] };
      if (o.order_type === 'takeaway') o.token_no = nextToken();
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
      const moved = [];
      body.items.forEach(({ order_item_id, quantity }) => {
        const line = find(o.items, order_item_id);
        if (quantity >= line.quantity) { moved.push(line); o.items = o.items.filter((i) => i !== line); return; }
        line.quantity -= quantity;
        line.total_price = line.unit_price * line.quantity;
        moved.push({ ...line, id: id(), quantity, total_price: line.unit_price * quantity });
      });
      const n = { ...o, id: id(), order_number: `ORD-${seq}`, status: 'active', created_at: now(), items: moved, kots: [], invoice: null, invoice_id: null };
      moved.forEach((i) => { i.order_id = n.id; });
      total(o); total(n);
      orders.push(n);
      return n;
    }
    if (method === 'post') addItems(o, body.items);
    if (method === 'delete') o.items = o.items.filter((i) => i.id !== Number(c));
    if (method === 'patch' && d === 'quantity') {
      const i = find(o.items, c);
      const delta = body.quantity - i.quantity;
      i.quantity = body.quantity;
      i.total_price = i.unit_price * i.quantity;
      if (i.kot_id && delta > 0) {
        // the kitchen already has this line: send only the extra plates as a new ticket
        const k = { id: id(), kot_number: `KOT-${seq}`, order_id: o.id, order_number: o.order_number, token_no: o.token_no, table_id: o.table_id, table_no: o.table_no, waiter_name: o.waiter_name, status: 'pending', created_at: now() };
        k.items = [{ ...i, id: id(), kot_id: k.id, order_item_id: i.id, quantity: delta, status: 'pending' }];
        kots.push(k); o.kots.push(k);
        i.status = 'ordered';
      } else if (delta < 0) {
        let cut = -delta;
        [...o.kots].reverse().forEach((k) => {
          k.items.filter((x) => x.order_item_id === i.id).forEach((x) => {
            const n = Math.min(cut, x.quantity); x.quantity -= n; cut -= n;
          });
          k.items = k.items.filter((x) => x.quantity > 0);
          if (!k.items.length) k.status = 'served';
        });
      }
    } else if (method === 'patch') { const i = find(o.items, c); i.unit_price = Number(body.new_price); i.total_price = i.unit_price * i.quantity; }
    total(o);
    return o;
  }

  if (res === 'kots') {
    if (method === 'get') return kots.filter((k) => k.status !== 'served');
    if (method === 'post') {
      const o = find(orders, body.order_id);
      const picked = o.items.filter((i) => !i.kot_id && (!body.order_item_ids || body.order_item_ids.includes(i.id)));
      const k = { id: id(), kot_number: `KOT-${seq}`, order_id: o.id, order_number: o.order_number, token_no: o.token_no, table_id: o.table_id, table_no: o.table_no, waiter_name: o.waiter_name, status: 'pending', created_at: now() };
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
      const inv = { id: id(), invoice_number: `INV-${seq}`, order_id: o.id, order_number: o.order_number, token_no: o.token_no, table_no: o.table_no, order_type: o.order_type, invoice_type: body.invoice_type, subtotal: o.subtotal, cgst_amount: tax / 2, sgst_amount: tax / 2, total_tax: tax, discount_amount: off, service_charge: 0, round_off: 0, grand_total: Math.round(o.subtotal + tax - off), paid_amount: 0, payment_status: 'unpaid', items: o.items, payments: [], created_at: now() };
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
        const rest = t && open().find((x) => x.table_id === t.id);
        if (rest) t.current_order_id = rest.id; // a split bill is still unpaid
        else if (t) Object.assign(t, { status: 'available', current_order_id: null, active_sessions: 0 });
      } else inv.payment_status = 'partial';
      return inv;
    }
    return a === 'invoice' ? find(invoices, b) : invoices;
  }

  if (res === 'reports' && a === 'dashboard-stats') {
    return { todaySales: invoices.reduce((s, i) => s + i.grand_total, 26150), invoiceCount: invoices.length + 42, activeOrders: open().length, occupiedTables: tables.filter((t) => t.status === 'occupied').length, pendingKots: kots.filter((k) => ['pending', 'preparing'].includes(k.status)).length, salesSplit: [{ invoice_type: 'gst', total: 19800 }, { invoice_type: 'non_gst', total: 6350 }] };
  }
  // SAMPLE report numbers (deterministic per date) so the demo report pages are not empty
  if (res === 'reports' && ['daily-sales', 'category-sales', 'payment-modes', 'item-sales'].includes(a)) {
    const start = new Date(`${params?.start_date}T00:00:00`), end = new Date(`${params?.end_date}T00:00:00`);
    const days = [];
    for (let d = new Date(start); d <= end && days.length < 366; d.setDate(d.getDate() + 1)) days.push(new Date(d));
    const wave = (d, k) => 0.75 + (((d.getDate() * 7 + d.getMonth() * 3 + k) % 11) / 11) * 0.6;
    if (a === 'daily-sales') {
      return days.map((d) => { const total_orders = Math.round(38 * wave(d, 1)); const total_sales = Math.round(total_orders * 310 * wave(d, 2)); return { date: d.toISOString(), total_orders, total_sales, total_tax: Math.round(total_sales * 0.05), total_discount: Math.round(total_sales * 0.02) }; });
    }
    const n = days.length;
    if (a === 'category-sales') return categories.map((c, i) => ({ category: c.name, quantity_sold: Math.round(n * (120 - i * 25)), total_amount: Math.round(n * (14000 - i * 3200)) }));
    if (a === 'payment-modes') return [['cash', 0.48], ['upi', 0.37], ['card', 0.15]].map(([payment_mode, share]) => ({ payment_mode, total_amount: Math.round(n * 11800 * share), count: Math.round(n * 38 * share) }));
    return menu.slice(0, 12).map((m, i) => ({ item_name: m.item_name, category: m.category_name, total_quantity: Math.round(n * (14 - i)), total_amount: Math.round(n * (14 - i) * m.price) }));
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
