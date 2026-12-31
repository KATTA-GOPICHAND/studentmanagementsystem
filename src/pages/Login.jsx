import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Shield, GraduationCap, User, Users, School, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { ADMIN_NAME, ADMIN_LOGIN_NAME, LOGIN_CREDENTIALS, ROLE_PASSWORDS, STORAGE_KEYS, getList } from '../utils/storage';

const ROLES = [
  { key: 'admin', label: 'Admin', icon: Shield },
  { key: 'teacher', label: 'Teacher', icon: GraduationCap },
  { key: 'student', label: 'Student', icon: User },
  { key: 'parent', label: 'Parent', icon: Users },
];

export default function Login() {
  const { login, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('admin');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [childId, setChildId] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const students = getList(STORAGE_KEYS.students);
  const teachers = getList(STORAGE_KEYS.teachers);
  const demoEmail = role === 'admin' ? LOGIN_CREDENTIALS.email
    : role === 'teacher' ? teachers[0]?.email || 'meena@school.com'
    : role === 'student' ? students[0]?.email || 'aarav@student.com'
    : students[0]?.parentEmail || 'parent.aarav@parent.com';
  const demoPassword = role === 'admin' ? LOGIN_CREDENTIALS.password : ROLE_PASSWORDS[role];

  const clearError = () => { setFormError(''); setErrors({}); };

  const selectRole = (r) => {
    setRole(r);
    setIdentifier('');
    setPassword('');
    clearError();
  };

  const selectMode = (m) => {
    setMode(m);
    if (m === 'signup' && role === 'admin') setRole('student');
    clearError();
  };

  const fillDemo = () => {
    setMode('login');
    setIdentifier(demoEmail);
    setPassword(demoPassword);
    clearError();
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    clearError();
    const e = {};
    if (mode === 'signup' && !name.trim()) e.name = 'Name is required.';
    if (!identifier.trim()) e.identifier = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim()) && !(mode === 'login' && role === 'admin' && identifier.trim().toLowerCase() === ADMIN_LOGIN_NAME.toLowerCase())) {
      e.identifier = 'Enter a valid email address.';
    }
    if (!password) e.password = 'Password is required.';
    else if (mode === 'signup' && password.length < 6) e.password = 'Minimum 6 characters.';
    setErrors(e);
    if (Object.keys(e).length) return;

    const res = mode === 'login'
      ? login(identifier, password, role)
      : signUp({ name, email: identifier, password, role, childId });
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    navigate(`/${res.user.role}`);
  };

  return (
    <div className="auth-page">
      <div className="auth-header">
        <div className="brand-icon"><School size={26} /></div>
        <div>
          <div className="brand-title">Student Management System</div>
          <div className="brand-sub">Open Website (Home Page)</div>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-tabs">
          <button type="button" className={`auth-tab ${mode === 'login' ? 'active' : ''}`} onClick={() => selectMode('login')}>Login</button>
          <button type="button" className={`auth-tab ${mode === 'signup' ? 'active' : ''}`} onClick={() => selectMode('signup')}>Sign Up</button>
        </div>

        <h1 className="auth-title">{mode === 'login' ? 'Login' : 'Sign Up'}</h1>
        <p className="auth-sub">Select your role to continue</p>

        <div className="role-cards">
          {ROLES.map(({ key, label, icon: Icon }) => {
            const disabled = mode === 'signup' && key === 'admin';
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                className={`role-card role-${key} ${role === key ? 'active' : ''}`}
                onClick={() => selectRole(key)}
                title={disabled ? `Admin account is fixed to ${ADMIN_NAME}` : undefined}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {formError && (
          <div className="form-error-banner error-retry">
            <span><AlertCircle size={16} /> {formError}</span>
            <button type="button" onClick={clearError}>Try Again</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode === 'signup' && (
            <label className="field">
              <span>Full Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </label>
          )}

          <label className="field">
            <span>{mode === 'login' && role === 'admin' ? 'Admin Email or Name' : 'Email'}</span>
            <div className={`input-wrap ${errors.identifier ? 'has-error' : ''}`}>
              <Mail size={18} className="input-icon" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={mode === 'login' ? demoEmail : 'you@example.com'}
                autoComplete="username"
              />
            </div>
            {errors.identifier && <span className="field-error">{errors.identifier}</span>}
          </label>

          <label className="field">
            <span>Password</span>
            <div className={`input-wrap ${errors.password ? 'has-error' : ''}`}>
              <Lock size={18} className="input-icon" />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password visibility">
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </label>

          {mode === 'signup' && role === 'parent' && (
            <label className="field">
              <span>Child</span>
              <select value={childId || students[0]?.id || ''} onChange={(e) => setChildId(e.target.value)}>
                {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
              </select>
            </label>
          )}

          <button type="submit" className={`btn-primary role-btn-${role}`}>
            {mode === 'login' ? 'Login' : 'Sign Up'} as {role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        </form>

        {mode === 'login' && (
          <div className="demo-box">
            <div className="demo-title">{role === 'admin' ? `Admin (${ADMIN_NAME})` : role.charAt(0).toUpperCase() + role.slice(1)} credentials</div>
            <button type="button" className="demo-chip" onClick={fillDemo}>
              {demoEmail} / {demoPassword}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
