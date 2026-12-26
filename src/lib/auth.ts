import { AuthUser, UserRole } from '../types/auth';

export const AUTH_STORAGE_KEY = 'sjm_auth_session_v1';

interface RoleAccountDefinition {
  id: string;
  role: UserRole;
  username: string;
  password: string;
  displayName: string;
  title: string;
}

export const DEMO_ACCOUNTS: Record<UserRole, RoleAccountDefinition> = {
  operator: {
    id: 'usr-operator-01',
    role: 'operator',
    username: 'operator',
    password: 'op123',
    displayName: 'Substation Operator',
    title: 'Field Monitoring & Alert Response'
  },
  admin: {
    id: 'usr-admin-01',
    role: 'admin',
    username: 'admin',
    password: 'admin123',
    displayName: 'System Administrator',
    title: 'Full Hardware Calibration & Config'
  }
};

/**
 * Validates login credentials for the selected role (Operator or Administrator).
 */
export function authenticateRole(
  role: UserRole,
  username: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const cleanUser = username.trim().toLowerCase();
  const account = DEMO_ACCOUNTS[role];

  if (!cleanUser || !password) {
    return { ok: false, error: 'Please enter both username and password.' };
  }

  if (cleanUser !== account.username || password !== account.password) {
    return {
      ok: false,
      error: `Invalid ${role === 'admin' ? 'Administrator' : 'Operator'} credentials.`
    };
  }

  return {
    ok: true,
    user: {
      id: account.id,
      username: account.username,
      displayName: account.displayName,
      role: account.role,
      title: account.title,
      loginAt: Date.now()
    }
  };
}

export function loadStoredSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (
      parsed &&
      (parsed.role === 'admin' || parsed.role === 'operator') &&
      typeof parsed.username === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredSession(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private-mode access errors
  }
}
