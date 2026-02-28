// src/config/api.js
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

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
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};