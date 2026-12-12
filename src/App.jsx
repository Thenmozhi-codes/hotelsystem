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
import AdminLayout from './layouts/AdminLayout';
import POSLayout from './layouts/POSLayout';
import AdminDashboard from './features/dashboard/DashboardPage';
import AdminHub from './features/admin/AdminHub';
import { ADMIN_SECTIONS, LEGACY_REDIRECTS } from './features/admin/adminNav';
import KitchenPage from './features/kitchen/KitchenPage';
import ServerPage from './features/server/ServerPage';
import HistoryPage from './features/history/HistoryPage';

import { Toaster } from 'sonner';
import ConfirmHost from './shared/ui/touch/ConfirmHost';

// App Component
function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <Toaster position="top-center" richColors />
      <ConfirmHost />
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
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                {ADMIN_SECTIONS.filter((s) => s.pages).map((s) => [
                  <Route key={s.key} path={`/admin/${s.key}`} element={<AdminHub section={s} />} />,
                  ...s.pages.map((p) => <Route key={`${s.key}/${p.key}`} path={`/admin/${s.key}/${p.key}`} element={p.element} />),
                ])}
                {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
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

            {/* Cashier Routes: the waiter's screens plus Payment (canPay). History is the only extra page. */}
            <Route element={<ProtectedRoute allowedRoles={['cashier', 'admin']} />}>
              <Route element={<POSLayout roleType="cashier" />}>
                <Route path="/cashier" element={<ServerPage canPay />} />
                <Route path="/cashier/take-order" element={<Navigate to="/cashier" replace />} />
                <Route path="/cashier/history" element={<div className="h-full p-3 sm:p-4"><HistoryPage /></div>} />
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
