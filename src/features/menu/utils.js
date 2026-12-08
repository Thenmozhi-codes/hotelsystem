/** Price shown / charged for an item, depending on dine-in vs takeaway. */
export const getUnitPrice = (item, mode) =>
  parseFloat(
    (mode === 'takeaway' ? item.takeaway_price || item.dine_in_price : item.dine_in_price) || item.price
  );

export const filterMenu = (items, categoryId, query) => {
  const q = query.toLowerCase();
  return items.filter((item) => {
    const matchesCat = categoryId === 'all' || item.category_id === categoryId;
    const matchesSearch = item.item_name.toLowerCase().includes(q) || (item.item_code ?? '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });
};

// ───────────── Admin: menu management ─────────────

export const ADMIN_ROWS_PER_PAGE = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // the server rejects larger uploads (default 5 MB)

export const formatPrice = (value) => `₹${parseFloat(value).toFixed(2)}`;

/** categoryFilter is 'all' or a category id as text (it comes from a <select>). */
export function filterAdminItems(items, search, categoryFilter) {
  const q = search.toLowerCase();
  return items.filter((item) => {
    const matchesSearch = item.item_name.toLowerCase().includes(q) || (item.item_code ?? '').toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'all' || item.category_id?.toString() === categoryFilter;
    return matchesSearch && matchesCategory;
  });
}

export const filterCategories = (categories, search) => {
  const q = search.toLowerCase();
  return categories.filter((cat) => cat.name.toLowerCase().includes(q));
};

// Item form: every input is kept as text while typing and converted in toItemPayload.
export const newItemForm = (categories) => ({
  category_id: categories[0] ? String(categories[0].id) : '',
  item_name: '',
  item_code: '',
  description: '',
  dine_in_price: '',
  takeaway_price: '',
  gst_percentage: '5',
  food_type: 'veg',
});

export const itemToForm = (item) => ({
  category_id: item.category_id != null ? String(item.category_id) : '',
  item_name: item.item_name,
  item_code: item.item_code ?? '',
  description: item.description ?? '',
  dine_in_price: String(item.dine_in_price ?? ''),
  takeaway_price: String(item.takeaway_price ?? ''),
  gst_percentage: String(item.gst_percentage ?? 5),
  food_type: item.food_type || 'veg',
});

/**
 * Body for POST/PUT /menu-items (sent as multipart, so every value ends up as text).
 * The server's update overwrites hsn_code with NULL and is_available with "available" whenever they are
 * missing, so both are always sent back. is_available / is_active come from the LIVE row (`item`), not from
 * the form snapshot: a stock change made while the dialog was open must survive the save. They go out as
 * 'true' / 'false' because the server's sanitizer reads '0' as true.
 */
export function toItemPayload(form, item) {
  const payload = {
    category_id: parseInt(form.category_id, 10),
    item_name: form.item_name.trim(),
    item_code: form.item_code.trim(),
    description: form.description.trim(),
    dine_in_price: form.dine_in_price,
    takeaway_price: form.takeaway_price,
    gst_percentage: form.gst_percentage,
    food_type: form.food_type,
    is_available: String(item ? !!item.is_available : true),
    is_active: String(item ? !!item.is_active : true),
  };
  if (item?.hsn_code) payload.hsn_code = item.hsn_code;
  return payload;
}

/** Takeaway price follows the dine-in price until the person types a different takeaway price. */
export const withDineInPrice = (form, dineIn) => ({
  ...form,
  dine_in_price: dineIn,
  takeaway_price:
    form.takeaway_price === '' || form.takeaway_price === form.dine_in_price ? dineIn : form.takeaway_price,
});

export const newCategoryForm = () => ({ name: '', display_order: '0', is_active: true });

export const categoryToForm = (category) => ({
  name: category.name,
  display_order: String(category.display_order ?? 0),
  is_active: !!category.is_active,
});

export const toCategoryPayload = (form) => ({
  name: form.name.trim(),
  display_order: parseInt(form.display_order, 10) || 0,
  is_active: form.is_active,
});
