import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/common/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.roleName)) {
    // Determine where to send them based on their role
    switch (user.roleName) {
      case 'admin': return <Navigate to="/admin" replace />;
      case 'server': return <Navigate to="/server" replace />;
      case 'kitchen': return <Navigate to="/kitchen" replace />;
      case 'cashier': return <Navigate to="/cashier" replace />;
      default: return <Navigate to="/login" replace />;
    }
  }

  return <Outlet />;
}
