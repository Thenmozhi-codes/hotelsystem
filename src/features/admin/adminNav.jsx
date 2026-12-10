import {
  CalendarDays, ClipboardList, FileBarChart, Layers, LayoutDashboard, Monitor, PackagePlus, Printer, Receipt,
  Settings, ShoppingCart, Store, TableProperties, TrendingUp, Truck, Undo2, UserRound, Users, UtensilsCrossed, Warehouse,
} from 'lucide-react';
import HistoryPage from '../history/HistoryPage';
import MenuPage from '../menu/MenuPage';
import SettingsPage from '../settings/SettingsPage';
import TablesPage from '../tables/TablesPage';
import UsersPage from '../users/UsersPage';
import CustomersPage from '../customers/CustomersPage';
import DisplaySettingPage from './pages/DisplaySettingPage';
import PurchaseBillsPage from './pages/PurchaseBillsPage';
import PurchaseReportPage from './pages/PurchaseReportPage';
import { DatewiseReportPage, DeptReportPage, ItemReportPage } from './pages/SalesReportPages';
import { AddonPage, InventoryRegisterPage, PurchaseReturnPage, SupplierPage } from './pages/SimplePages';

/**
 * The admin menu, in one place. The left rail shows the sections; a section with `pages` opens a grid of tiles.
 * Routes are /admin/<section> (the tiles) and /admin/<section>/<page>.
 * To add a screen: add a page here, nothing else.
 */
export const ADMIN_SECTIONS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  {
    key: 'purchase', label: 'Purchase', icon: ShoppingCart, blurb: 'Bills from suppliers, returns and totals.',
    pages: [
      { key: 'bills', label: 'Purchase bills', hint: 'Record supplier bills', icon: Receipt, element: <PurchaseBillsPage /> },
      { key: 'return', label: 'Purchase return', hint: 'Goods sent back', icon: Undo2, element: <PurchaseReturnPage /> },
      { key: 'report', label: 'Purchase report', hint: 'By supplier and item', icon: FileBarChart, element: <PurchaseReportPage /> },
    ],
  },
  {
    key: 'sales', label: 'Sales', icon: TrendingUp, blurb: 'What you sold, by day, department, item and bill.',
    pages: [
      { key: 'datewise', label: 'Datewise report', hint: 'Sales for each day', icon: CalendarDays, element: <DatewiseReportPage /> },
      { key: 'dept', label: 'Dept report', hint: 'Sales by department', icon: Layers, element: <DeptReportPage /> },
      { key: 'item', label: 'Item report', hint: 'Sales by dish', icon: UtensilsCrossed, element: <ItemReportPage /> },
      { key: 'billwise', label: 'Bill wise report', hint: 'Every invoice', icon: Receipt, element: <HistoryPage /> },
    ],
  },
  {
    key: 'inventory', label: 'Inventory', icon: Warehouse, blurb: 'Stock, departments and add-ons.',
    pages: [
      { key: 'register', label: 'Inventory register', hint: 'Stock in hand', icon: ClipboardList, element: <InventoryRegisterPage /> },
      { key: 'department', label: 'Department', hint: 'Menu categories', icon: Layers, element: <MenuPage fixedTab="categories" /> },
      { key: 'addon', label: 'Addon', hint: 'Extras for dishes', icon: PackagePlus, element: <AddonPage /> },
    ],
  },
  {
    key: 'setting', label: 'Settings', icon: Settings, blurb: 'Set up the restaurant, people and devices.',
    pages: [
      { key: 'display', label: 'Display settings', hint: 'Time, date, photos', icon: Monitor, element: <DisplaySettingPage /> },
      { key: 'menu', label: 'Menu settings', hint: 'Dishes and prices', icon: UtensilsCrossed, element: <MenuPage fixedTab="items" /> },
      { key: 'restaurant', label: 'Restaurant details', hint: 'Name, GSTIN, footer', icon: Store, element: <SettingsPage only="restaurant" /> },
      { key: 'printer', label: 'Register printer', hint: 'Bill and kitchen printers', icon: Printer, element: <SettingsPage only="printers" /> },
      { key: 'table', label: 'Register table', hint: 'Tables and zones', icon: TableProperties, element: <TablesPage /> },
      { key: 'users', label: 'Users', hint: 'Staff logins', icon: Users, element: <UsersPage /> },
      { key: 'supplier', label: 'Supplier', hint: 'Who you buy from', icon: Truck, element: <SupplierPage /> },
      { key: 'customer', label: 'Customer', hint: 'Regular guests', icon: UserRound, element: <CustomersPage /> },
    ],
  },
];

export const sectionPath = (s) => s.path ?? `/admin/${s.key}`;

/** Which section / page a URL belongs to, for the rail highlight and the breadcrumb. */
export function locate(pathname) {
  const [, , sectionKey, pageKey] = pathname.split('/');
  const section = ADMIN_SECTIONS.find((s) => s.key === sectionKey) ?? ADMIN_SECTIONS[0];
  const page = section.pages?.find((p) => p.key === pageKey) ?? null;
  return { section, page };
}

// Old flat admin URLs still work (the dashboard banner and bookmarks use them).
export const LEGACY_REDIRECTS = {
  '/admin/reports': '/admin/sales/datewise',
  '/admin/users': '/admin/setting/users',
  '/admin/customers': '/admin/setting/customer',
  '/admin/menu': '/admin/setting/menu',
  '/admin/tables': '/admin/setting/table',
  '/admin/settings': '/admin/setting/restaurant',
};
