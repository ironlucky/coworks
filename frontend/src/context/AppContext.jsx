import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AppCtx = createContext(null);

const ROLE_LABELS = {
  candidate: 'Candidate',
  employee: 'Employee',
  manager: 'Manager',
  executive: 'Executive',
};

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('candidate');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.post('/auth/login', {})
      .then((data) => {
        setSession(data);
        setRole('candidate');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // roles a signed-in person actually has (demo: employee has employee+manager+executive access)
  const myRoles = ['candidate', 'employee', 'manager', 'executive'];

  const value = useMemo(() => ({
    session,
    role,
    setRole,
    myRoles,
    roleLabels: ROLE_LABELS,
    loading,
    error,
    currentEmployeeId: role === 'manager' ? session?.demoManager?.id : session?.demoEmployee?.id,
  }), [session, role, loading, error]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
