/**
 * Query key factory. Keep ALL keys here so socket sync and features
 * invalidate the exact same keys. Prefix keys (`all`) invalidate a whole domain.
 */
export const qk = {
  kots: {
    all: ['kots'],
    active: () => ['kots', 'active'],
  },
  menu: {
    all: ['menu'],
    active: () => ['menu', 'active'],
    list: () => ['menu', 'list'],
  },
  categories: {
    all: ['categories'],
    active: () => ['categories', 'active'],
    list: () => ['categories', 'list'],
  },
  tables: {
    all: ['tables'],
    list: () => ['tables', 'list'],
  },
  orders: {
    all: ['orders'],
    active: () => ['orders', 'active'],
    detail: (id) => ['orders', 'detail', id],
  },
  dashboard: {
    all: ['dashboard'],
    stats: () => ['dashboard', 'stats'],
  },
  customers: {
    all: ['customers'],
    list: (search = '') => ['customers', 'list', search],
  },
  users: {
    all: ['users'],
    list: () => ['users', 'list'],
  },
  roles: { all: ['roles'] },
  billing: {
    all: ['billing'],
    invoices: () => ['billing', 'invoices'],
    invoice: (id) => ['billing', 'invoice', id],
  },
  settings: {
    all: ['settings'],
    list: () => ['settings', 'list'],
  },
  printers: {
    all: ['printers'],
    list: () => ['printers', 'list'],
  },
};
