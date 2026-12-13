import { Command,  } from 'lucide-react';
import CashierMenuPanel, { quickAddMode } from '../../cashier/components/CashierMenuPanel';
import { useServerStore } from '../store';

/**
 * Waiter order screen menu: the same kiosk layout as the cashier (button navbar, category rail, paged button grid,
 * keyboard search), driven by the server store. Waiters cannot toggle stock, so that button is off.
 */
export default function MenuPanel({ footer, menu, categories, selectedTable, onBack, overlay, onCloseOverlay }) {
  const actions = [
    { id: 'quick', label: 'Quick Add', Icon: Command, tone: 'dark', title: 'Quick add (Ctrl+K)', onClick: () => quickAddMode(useServerStore) },
  ];
  return <CashierMenuPanel footer={footer} menu={menu} categories={categories} selectedTable={selectedTable} onBack={onBack} store={useServerStore} allowStock={false} actions={actions} slimNav overlay={overlay} onCloseOverlay={onCloseOverlay} />;
}