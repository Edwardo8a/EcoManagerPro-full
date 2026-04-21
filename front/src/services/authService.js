import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

// Helper para parsear respuesta de forma segura
const safeJson = async (res) => {
  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Error de conexión con el servidor');
  }
  return res.json();
};

// Helper para extraer mensaje de error del backend
// Soporta: { error: '...' } y { errors: [{msg: '...'}] }
const extractError = (data) => {
  if (data.error) return data.error;
  if (data.errors && Array.isArray(data.errors)) {
    return data.errors.map(e => e.msg).join(', ');
  }
  return 'Error desconocido';
};

export const authService = {
  async register(userData) {
    const res = await fetch(API_ENDPOINTS.auth.register, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    const data = await safeJson(res);
    if (!res.ok) {
      const err = new Error(extractError(data));
      err.errors = data.errors || null;
      throw err;
    }
    if (data.token) localStorage.setItem('token', data.token);
    return data;
  },

  async login(credentials) {
    const res = await fetch(API_ENDPOINTS.auth.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await safeJson(res);
    if (!res.ok) {
      const err = new Error(extractError(data));
      err.errors = data.errors || null;
      throw err;
    }
    if (data.token) localStorage.setItem('token', data.token);
    return data;
  },

  async logout() {
    const res = await fetch(API_ENDPOINTS.auth.logout, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    localStorage.removeItem('token');
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return {};
    return res.json();
  },

  async getCurrentUser() {
    const res = await fetch(API_ENDPOINTS.auth.me, {
      headers: getAuthHeaders(),
    });
    const data = await safeJson(res);
    if (!res.ok) throw new Error(extractError(data));
    return data.user;
  },
};