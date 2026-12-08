/** The only settings keys this screen edits. */
export const RESTAURANT_FIELDS = [
  'restaurant_name',
  'restaurant_gstin',
  'restaurant_address',
  'restaurant_phone',
  'currency_symbol',
  'invoice_footer',
];

export const settingsToForm = (settings) =>
  Object.fromEntries(
    RESTAURANT_FIELDS.map((key) => [key, settings[key] ?? (key === 'currency_symbol' ? '₹' : '')])
  );

/**
 * Body for PUT /settings: ONLY the keys on this form, trimmed.
 * The server also keeps order / KOT / invoice counters in the same table; sending the whole
 * object back would overwrite those counters with stale numbers.
 */
export const toSettingsPayload = (form) =>
  Object.fromEntries(RESTAURANT_FIELDS.map((key) => [key, String(form[key] ?? '').trim()]));

export const hasEmptyValue = (payload) => Object.values(payload).some((value) => value === '');

export const isSameSettings = (a, b) => RESTAURANT_FIELDS.every((key) => a[key] === b[key]);
