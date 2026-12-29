import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, GraduationCap, Shield, User } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { LOGIN_CREDENTIALS } from '../utils/storage';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setFormError('');
    if (!validate()) return;
    const res = login(email.trim(), password, role);
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    navigate(res.user.role === 'admin' ? '/admin' : '/student');
  };

  const switchRole = (r) => {
    setRole(r);
    setErrors({});
    setFormError('');
  };

  const fillCredentials = (r) => {
    switchRole(r);
    setEmail(LOGIN_CREDENTIALS.email);
    setPassword(LOGIN_CREDENTIALS.password);
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon"><GraduationCap size={36} /></div>
          <span>EduManage</span>
        </div>
        <div className="login-hero">
          <h1>Student Management System</h1>
          <p>A modern platform to manage students, teachers, courses, and attendance — all in one place.</p>
          <div className="login-features">
            <div className="login-feature"><span className="lf-dot" /> Centralized student records</div>
            <div className="login-feature"><span className="lf-dot" /> Real-time attendance tracking</div>
            <div className="login-feature"><span className="lf-dot" /> Role-based secure access</div>
          </div>
        </div>
        <div className="login-left-footer">© 2026 EduManage. All rights reserved.</div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <div className="role-toggle">
            <button type="button" className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => switchRole('admin')}>
              <Shield size={18} /> Admin Login
            </button>
            <button type="button" className={`role-btn ${role === 'student' ? 'active' : ''}`} onClick={() => switchRole('student')}>
              <User size={18} /> Student Login
            </button>
          </div>

          {formError && <div className="form-error-banner">{formError}</div>}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            <label className="field">
              <span>Email address</span>
              <div className={`input-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder={LOGIN_CREDENTIALS.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>
              {errors.email && <span className="field-error">{errors.email}</span>}
            </label>

            <label className="field">
              <span>Password</span>
              <div className={`input-wrap ${errors.password ? 'has-error' : ''}`}>
                <Lock size={18} className="input-icon" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password visibility">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </label>

            <button type="submit" className="btn-primary btn-block">Sign in as {role === 'admin' ? 'Admin' : 'Student'}</button>
          </form>

          <div className="demo-box">
            <p className="demo-title">Login credentials</p>
            <div className="demo-row">
              <button type="button" className="demo-chip" onClick={() => fillCredentials('admin')}>
                Admin: {LOGIN_CREDENTIALS.email} / {LOGIN_CREDENTIALS.password}
              </button>
            </div>
            <div className="demo-row">
              <button type="button" className="demo-chip" onClick={() => fillCredentials('student')}>
                Student: {LOGIN_CREDENTIALS.email} / {LOGIN_CREDENTIALS.password}
              </button>
            </div>
            <p className="demo-note">Choose Admin or Student above to open the corresponding dashboard.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
