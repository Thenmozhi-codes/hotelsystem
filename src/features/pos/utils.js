const FORMATTER = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,234.50 */
export const formatINR = (value) => `₹${FORMATTER.format(Number(value) || 0)}`;

/** ₹280 for whole rupees, ₹280.50 otherwise: for price tags on cards. */
export const formatPriceShort = (value) => {
  const n = Number(value) || 0;
  return `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
};

const byCode = (a, b) => (a.item_code ?? '').localeCompare(b.item_code ?? '', undefined, { numeric: true });

/**
 * Menu items matching `query`, best match first: exact code, code prefix, name prefix,
 * a word of the name starting with it, then anything containing it. No query = everything by code.
 */
export function rankMenuMatches(menu, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [...menu].sort(byCode);

  const scored = [];
  for (const item of menu) {
    const code = (item.item_code ?? '').toLowerCase();
    const name = item.item_name.toLowerCase();
    let score = 0;
    if (code === q) score = 100;
    else if (code.startsWith(q)) score = 80;
    else if (name.startsWith(q)) score = 70;
    else if (name.split(/\s+/).some((word) => word.startsWith(q))) score = 60;
    else if (name.includes(q) || code.includes(q)) score = 40;
    if (score) scored.push({ item, score });
  }
  return scored.sort((a, b) => b.score - a.score || byCode(a.item, b.item)).map((s) => s.item);
}

/** The item the Enter key should add from a search box: an exact code, or the only match. Otherwise null. */
export function quickAddTarget(menu, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const matches = rankMenuMatches(menu, q);
  const exact = matches.find((item) => (item.item_code ?? '').toLowerCase() === q);
  return exact ?? (matches.length === 1 ? matches[0] : null);
}

export const FOOD_TYPES = {
  veg: { label: 'Vegetarian', color: '#16a34a' },
  non_veg: { label: 'Non-vegetarian', color: '#b91c1c' },
  egg: { label: 'Contains egg', color: '#d97706' },
};

/** Groups tables by floor, keeping the order the server sent them in. */
export function groupByFloor(tables) {
  const groups = new Map();
  for (const table of tables) {
    const floor = table.floor || 'Main';
    if (!groups.has(floor)) groups.set(floor, []);
    groups.get(floor).push(table);
  }
  return [...groups.entries()].map(([floor, items]) => ({ floor, tables: items }));
}
