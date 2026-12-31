import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Mail, UserRoundCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { ROLE_NAV, ROLE_LABELS } from '../utils/navigation';
import { ADMIN_NAME } from '../utils/storage';

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role;
  const items = ROLE_NAV[role] || [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{role === 'admin' ? `Welcome, ${ADMIN_NAME}` : 'Role-Based Dashboard'}</h1>
          <p>{ROLE_LABELS[role]}</p>
        </div>
      </div>

      {role === 'admin' && (
        <section className="card admin-profile-card">
          <div className="admin-profile-icon"><ShieldCheck size={32} /></div>
          <div className="admin-profile-info">
            <h3>Admin Profile</h3>
            <div className="admin-profile-name">{ADMIN_NAME}</div>
            <div className="admin-profile-meta"><UserRoundCheck size={15} /> Admin</div>
            <div className="admin-profile-meta"><Mail size={15} /> {user?.email}</div>
          </div>
        </section>
      )}

      <div className="module-grid">
        {items.map((item) => (
          <Link key={item.key} to={`/${role}/${item.key}`} className="module-tile">
            <span>{item.label}</span>
            <ArrowRight size={18} />
          </Link>
        ))}
      </div>
    </div>
  );
}
