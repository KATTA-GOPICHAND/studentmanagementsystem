import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { School, Menu, X, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { ROLE_NAV, ROLE_LABELS } from '../utils/navigation';
import { ADMIN_NAME } from '../utils/storage';
import Modal from './Modal';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const role = user?.role;
  const items = ROLE_NAV[role] || [];
  const activeModule = items.find((item) => location.pathname === `/${role}/${item.key}`);

  const handleNo = () => {
    setConfirmLogout(false);
    logout();
    navigate('/end');
  };

  return (
    <div className={`app-shell role-${role}`}>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><School size={24} /></div>
          <div>
            <div className="brand-title">Student Management</div>
            <div className="brand-sub">{ROLE_LABELS[role]} Panel</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink
            to={`/${role}`}
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setOpen(false)}
          >
            <LayoutDashboard size={19} />
            <span>Role-Based Dashboard</span>
          </NavLink>
          <div className="nav-divider" />
          {items.map(({ key, label }) => (
            <NavLink
              key={key}
              to={`/${role}/${key}`}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <span className="nav-dot" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">{role === 'admin' ? <ShieldCheck size={20} /> : user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            <div className="user-chip-info">
              <div className="user-chip-name">{role === 'admin' ? ADMIN_NAME : user?.name}</div>
              <div className="user-chip-role">{ROLE_LABELS[role]}</div>
            </div>
          </div>
          <button className="btn-logout" onClick={() => setConfirmLogout(true)}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <div className="main-wrap">
        <header className="topbar">
          <button className="mobile-menu-btn" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <div className="topbar-left">
            <h2 className="topbar-title">
              {role === 'admin' && !activeModule ? `Welcome, ${ADMIN_NAME}` : activeModule ? activeModule.label : 'Role-Based Dashboard'}
            </h2>
            <p className="topbar-sub">{ROLE_LABELS[role]}</p>
          </div>
          <div className="topbar-right">
            <div className="role-pill">{ROLE_LABELS[role]}</div>
            {role === 'admin' && <span className="topbar-user-name">{ADMIN_NAME}</span>}
            <div className={`avatar avatar-sm ${role === 'admin' ? 'admin-icon' : ''}`}>
              {role === 'admin' ? <ShieldCheck size={18} /> : user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {confirmLogout && (
        <Modal title="Continue Using Website?" onClose={() => setConfirmLogout(false)}>
          <div className="form-actions">
            <button className="btn-secondary" onClick={() => setConfirmLogout(false)}>Yes</button>
            <button className="btn-danger" onClick={handleNo}>No</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
