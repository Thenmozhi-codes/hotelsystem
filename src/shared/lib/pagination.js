/** Page numbers are clamped, so a list that shrinks while open (live updates, deletes) never shows an empty page. */
export function paginate(items, requestedPage, pageSize) {
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const page = Math.min(Math.max(requestedPage, 1), Math.max(totalPages, 1));
  const start = (page - 1) * pageSize;
  return { page, totalItems, totalPages, start, rows: items.slice(start, start + pageSize) };
}

/** [{type:'page', page} | {type:'gap', key}]: first, last and the neighbours of the current page, with "…" around them. */
export function pageButtons(current, total) {
  const out = [];
  for (let page = 1; page <= total; page += 1) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) out.push({ type: 'page', page });
    else if (page === current - 2 || page === current + 2) out.push({ type: 'gap', key: page });
  }
  return out;
}
