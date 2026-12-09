import { Command, ReceiptText } from 'lucide-react';
import CashierMenuPanel from '../../cashier/components/CashierMenuPanel';
import { useServerStore } from '../store';

/**
 * Waiter order screen menu: the same kiosk layout as the cashier (button navbar, category rail, paged button grid,
 * keyboard search), driven by the server store. Waiters cannot toggle stock, so that button is off.
 */
export default function MenuPanel({ menu, categories, selectedTable, onBack }) {
  const actions = [
    { id: 'quick', label: 'Quick Add', Icon: Command, tone: 'dark', title: 'Quick add (Ctrl+K)', onClick: () => useServerStore.getState().setPaletteOpen(true) },
    { id: 'orders', label: 'Open Orders', Icon: ReceiptText, tone: 'primary', title: 'Open orders (F4)', onClick: () => useServerStore.getState().setOrdersOpen(true) },
  ];
  return <CashierMenuPanel menu={menu} categories={categories} selectedTable={selectedTable} onBack={onBack} store={useServerStore} allowStock={false} actions={actions} />;
}
