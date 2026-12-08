export const TABLES_PER_PAGE = 10;

export const sortTables = (tables) =>
  [...tables].sort((a, b) =>
    a.table_no.localeCompare(b.table_no, undefined, { numeric: true, sensitivity: 'base' })
  );

export const newTableForm = () => ({
  table_no: '',
  floor: 'Ground',
  capacity: '2', // kept as text while typing; converted in toPayload
  is_active: true,
  position_x: 0,
  position_y: 0,
});

export const tableToForm = (table) => ({
  table_no: table.table_no,
  floor: table.floor || '',
  capacity: String(table.capacity),
  is_active: !!table.is_active,
  position_x: table.position_x ?? 0,
  position_y: table.position_y ?? 0,
});

/**
 * Body for POST/PUT /tables. position_x / position_y are always sent back: the server's update
 * writes them as-is and fails when they are missing, so a clean payload must carry them.
 */
export const toPayload = (form) => ({
  table_no: form.table_no.trim(),
  floor: form.floor.trim(),
  capacity: parseInt(form.capacity, 10),
  is_active: form.is_active,
  position_x: form.position_x,
  position_y: form.position_y,
});
