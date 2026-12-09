import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './shared/lib/queryClient';
import RealtimeSync from './shared/realtime/RealtimeSync';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './pages/auth/AuthLayout';
import Login from './pages/Login';
import CommonLogin from './pages/CommonLogin';
import DashboardLayout from './layouts/DashboardLayout';
import POSLayout from './layouts/POSLayout';
import CashierLayout from './layouts/CashierLayout';
import AdminDashboard from './features/dashboard/DashboardPage';
import ReportsPage from './features/reports/ReportsPage';
import TablesPage from './features/tables/TablesPage';
import UsersPage from './features/users/UsersPage';
import CustomersPage from './features/customers/CustomersPage';
import MenuPage from './features/menu/MenuPage';
import SettingsPage from './features/settings/SettingsPage';
import KitchenPage from './features/kitchen/KitchenPage';
import ServerPage from './features/server/ServerPage';
import CashierBillingPage from './features/billing/CashierBillingPage';
import HistoryPage from './features/history/HistoryPage';
import CashierOrderPage from './features/cashier/CashierOrderPage';

import { Toaster } from 'sonner';

// App Component
function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <Toaster position="top-center" richColors />
      <SocketProvider>
        <RealtimeSync />
        <BrowserRouter>
          <Routes>
            {/* Login Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/admin/login" element={<Login />} />
              <Route path="/common/login" element={<CommonLogin />} />
            </Route>
            
            {/* Admin Routes with Dashboard Layout */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/reports" element={<ReportsPage />} />
                <Route path="/admin/users" element={<UsersPage />} />
                <Route path="/admin/customers" element={<CustomersPage />} />
                <Route path="/admin/menu" element={<MenuPage />} />
                <Route path="/admin/tables" element={<TablesPage />} />
                <Route path="/admin/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Server Routes */}
            <Route element={<ProtectedRoute allowedRoles={['server', 'admin']} />}>
              <Route element={<POSLayout roleType="server" />}>
                <Route path="/server" element={<ServerPage />} />
              </Route>
            </Route>

            {/* Kitchen Routes */}
            <Route element={<ProtectedRoute allowedRoles={['kitchen', 'admin']} />}>
              <Route element={<POSLayout roleType="kitchen" />}>
                <Route path="/kitchen" element={<KitchenPage />} />
              </Route>
            </Route>

            {/* Cashier Routes — kiosk shell: top bar + bottom dock, no sidebar */}
            <Route element={<ProtectedRoute allowedRoles={['cashier', 'admin']} />}>
              <Route element={<CashierLayout />}>
                <Route path="/cashier" element={<CashierBillingPage />} />
                <Route path="/cashier/take-order" element={<CashierOrderPage />} />
                <Route path="/cashier/history" element={<HistoryPage />} />
              </Route>
            </Route>

            {/* Default redirect based on auth */}
            <Route path="*" element={<Navigate to="/common/login" replace />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
