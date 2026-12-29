import { useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import { getSession, setSession as persistSession, clearSession, seedIfEmpty, ensureLoginAccounts, STORAGE_KEYS, getList } from '../utils/storage';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  useEffect(() => {
    seedIfEmpty();
  }, []);

  const login = (email, password, role) => {
    seedIfEmpty();
    ensureLoginAccounts();
    const users = getList(STORAGE_KEYS.users);
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password && u.role === role
    );
    if (!found) {
      return { ok: false, message: `Incorrect ${role === 'admin' ? 'Admin' : 'Student'} email or password.` };
    }
    const session = { id: found.id, name: found.name, email: found.email, role: found.role, studentId: found.studentId || null };
    setUser(session);
    persistSession(session);
    return { ok: true, user: session };
  };

  const logout = () => {
    setUser(null);
    clearSession();
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
