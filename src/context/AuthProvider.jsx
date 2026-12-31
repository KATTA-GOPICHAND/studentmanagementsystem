import { useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import {
  getSession, setSession as persistSession, clearSession, seedIfEmpty, ensureLoginAccounts,
  STORAGE_KEYS, getList, addItem, uid, ADMIN_NAME, ADMIN_LOGIN_NAME, LOGIN_CREDENTIALS,
} from '../utils/storage';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  useEffect(() => {
    seedIfEmpty();
  }, []);

  const startSession = (found) => {
    const session = {
      id: found.id, name: found.name, email: found.email, role: found.role,
      studentId: found.studentId || null, teacherId: found.teacherId || null,
    };
    setUser(session);
    persistSession(session);
    return { ok: true, user: session };
  };

  const login = (identifier, password, role) => {
    seedIfEmpty();
    ensureLoginAccounts();
    const users = getList(STORAGE_KEYS.users);
    const value = identifier.trim().toLowerCase();
    const found = role === 'admin'
      ? users.find((u) =>
          u.role === 'admin' &&
          u.name === ADMIN_NAME &&
          (value === LOGIN_CREDENTIALS.email.toLowerCase() || value === ADMIN_LOGIN_NAME.toLowerCase()) &&
          u.password === password
        )
      : users.find((u) =>
          u.role === role &&
          (u.email || '').toLowerCase() === value &&
          u.password === password
        );
    if (!found) return { ok: false, message: 'Invalid login details. Please try again.' };
    return startSession(found);
  };

  const signUp = ({ name, email, password, role, childId }) => {
    seedIfEmpty();
    ensureLoginAccounts();
    if (role === 'admin') return { ok: false, message: 'Admin account cannot be created.' };
    const users = getList(STORAGE_KEYS.users);
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, message: 'Email already exists. Please try again.' };
    }
    const account = {
      id: uid('U'), name: name.trim(), email: email.trim(), password, role,
      ...(role === 'parent' ? { studentId: childId || getList(STORAGE_KEYS.students)[0]?.id || null } : {}),
    };
    addItem(STORAGE_KEYS.users, account);
    return startSession(account);
  };

  const logout = () => {
    setUser(null);
    clearSession();
  };

  return <AuthContext.Provider value={{ user, login, signUp, logout }}>{children}</AuthContext.Provider>;
}
