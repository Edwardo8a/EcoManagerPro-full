// src/config/api.js
// En desarrollo, usa el proxy de Vite (relativo)
// En producción, usa la URL completa

const isDevelopment = import.meta.env.DEV;
const API_BASE = isDevelopment 
  ? '/api'  // Vite redirigirá a http://localhost:3001/api
  : (import.meta.env.VITE_API_URL || 'https://tu-dominio.com/api');

export const API_ENDPOINTS = {
  base: API_BASE,
  auth: {
    register: `${API_BASE}/auth/register`,
    login: `${API_BASE}/auth/login`,
    logout: `${API_BASE}/auth/logout`,
    me: `${API_BASE}/auth/me`,
  },
  dashboard: `${API_BASE}/dashboard`,
  search: `${API_BASE}/search`,
  sensors: `${API_BASE}/sensors`,
  empresas: `${API_BASE}/empresas`,
  denuncias: `${API_BASE}/denuncias`,
  admin: {
    empresas: `${API_BASE}/admin/empresas`,
    usuarios: `${API_BASE}/admin/usuarios`,
  },
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};