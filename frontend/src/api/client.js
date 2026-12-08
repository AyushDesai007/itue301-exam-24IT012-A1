export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
