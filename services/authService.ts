
import type { Staff } from '../types';

// Use environment variable for API URL, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787/api';

// Store authentication token
let authToken: string | null = null;

/**
 * Set authentication token for API requests
 */
export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
};

/**
 * Get authentication token from memory or localStorage
 */
export const getAuthToken = (): string | null => {
  if (authToken) return authToken;
  const stored = localStorage.getItem('auth_token');
  if (stored) {
    authToken = stored;
    return stored;
  }
  return null;
};

/**
 * Create authenticated request headers
 */
const getAuthHeaders = (): HeadersInit => {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Autenticazione reale contro il Cloudflare Worker.
 * Effettua una POST su /api/login con { staffId, password }.
 */
export const authenticateUser = async (staffId: string, password: string): Promise<Staff> => {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ staffId, password })
  });

  let payload: any = null;
  try {
    payload = await res.json();
  } catch {
    // ignore JSON parse errors and handle below
  }

  if (!res.ok || !payload?.success) {
    const msg = payload?.message || 'Credenziali non valide o errore di connessione.';
    throw new Error(msg);
  }

  // Store the authentication token if provided
  if (payload.token) {
    setAuthToken(payload.token);
  }

  return payload.user as Staff;
};

/**
 * Cambio password reale (richiede verifica oldPassword lato backend).
 */
export const changePasswordRemote = async (userId: string, oldPassword: string, newPassword: string): Promise<void> => {
  const res = await fetch(`${API_BASE_URL}/change-password`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ userId, oldPassword, newPassword })
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok || !payload?.success) {
    const msg = payload?.message || 'Errore durante l\'aggiornamento della password.';
    throw new Error(msg);
  }
};

/**
 * Logout and clear authentication token
 */
export const logout = () => {
  setAuthToken(null);
};

// Initialize token from localStorage on module load
const storedToken = localStorage.getItem('auth_token');
if (storedToken) {
  authToken = storedToken;
}
