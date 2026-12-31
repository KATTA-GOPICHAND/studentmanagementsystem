import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { useAuth } from './context/useAuth';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ModulePage from './pages/ModulePage';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
}

function End() {
  return (
    <div className="auth-page end-page">
      <div className="auth-card end-card">
        <h1 className="auth-title">End</h1>
        <Link className="btn-primary" to="/login">Open Website (Home Page)</Link>
      </div>
    </div>
  );
}

function RoleRoutes({ role }) {
  return (
    <Route element={<ProtectedRoute roles={[role]} />}>
      <Route element={<Layout />}>
        <Route path={`/${role}`} element={<Dashboard />} />
        <Route path={`/${role}/:module`} element={<ModulePage />} />
      </Route>
    </Route>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/end" element={<End />} />
        </Route>
        {RoleRoutes({ role: 'admin' })}
        {RoleRoutes({ role: 'teacher' })}
        {RoleRoutes({ role: 'student' })}
        {RoleRoutes({ role: 'parent' })}
        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
