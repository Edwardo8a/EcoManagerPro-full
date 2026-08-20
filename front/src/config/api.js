// src/config/api.js
/**
 * Singleton Configurator for Frontend API & Endpoints
 */
class ApiConfigManager {
  constructor() {
    if (ApiConfigManager.instance) {
      return ApiConfigManager.instance;
    }

    this.isDev = import.meta.env.DEV;
    this.apiBase = this.isDev 
      ? '/api'  // Vite proxy dev
      : (import.meta.env.VITE_API_URL || '/api');

    this.endpoints = Object.freeze({
      base: this.apiBase,
      auth: {
        register: `${this.apiBase}/auth/register`,
        login: `${this.apiBase}/auth/login`,
        logout: `${this.apiBase}/auth/logout`,
        me: `${this.apiBase}/auth/me`,
      },
      dashboard: `${this.apiBase}/dashboard`,
      search: `${this.apiBase}/search`,
      sensors: `${this.apiBase}/sensors`,
      empresas: `${this.apiBase}/empresas`,
      denuncias: `${this.apiBase}/denuncias`,
      admin: {
        empresas: `${this.apiBase}/admin/empresas`,
        usuarios: `${this.apiBase}/admin/usuarios`,
      },
    });

    ApiConfigManager.instance = this;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }
}

const apiConfig = new ApiConfigManager();
Object.freeze(apiConfig);

export const API_ENDPOINTS = apiConfig.endpoints;
export const getAuthHeaders = () => apiConfig.getAuthHeaders();
export default apiConfig;