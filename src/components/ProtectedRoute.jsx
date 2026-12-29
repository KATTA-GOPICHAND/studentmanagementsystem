import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user } = useAuth();
  if (!user) return <Outlet />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
}
