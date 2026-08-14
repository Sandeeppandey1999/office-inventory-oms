import type { Role } from '../types/user';

const STORAGE_KEY = 'oms_auth';

export interface StoredAuth {
  token: string;
  username: string;
  fullName: string;
  role: Role;
  expiresAt: string;
}

export function loadAuth(): StoredAuth | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

export function saveAuth(auth: StoredAuth): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export function clearAuth(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}
