// src/services/adminService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

// ==================== EMPRESAS ====================

export const adminEmpresasAPI = {
  async getAll(params = {}) {
    // Limpiar parámetros undefined o null
    const cleanParams = {};
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        cleanParams[key] = params[key];
      }
    });
    
    const queryString = new URLSearchParams(cleanParams).toString();
    const url = `${API_ENDPOINTS.admin.empresas}${queryString ? `?${queryString}` : ''}`;
    
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || `Error ${res.status}`);
    }
    return res.json();
  },

  async getById(id) {
    const res = await fetch(`${API_ENDPOINTS.admin.empresas}/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Empresa no encontrada');
    return res.json();
  },

  async create(empresaData) {
    const res = await fetch(API_ENDPOINTS.admin.empresas, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(empresaData),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al crear empresa');
    }
    return res.json();
  },

  async update(id, empresaData) {
    const res = await fetch(`${API_ENDPOINTS.admin.empresas}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(empresaData),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al actualizar empresa');
    }
    return res.json();
  },

  async delete(id, hardDelete = false) {
    const res = await fetch(`${API_ENDPOINTS.admin.empresas}/${id}?hard_delete=${hardDelete}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al eliminar empresa');
    }
    return res.json();
  },
};

// ==================== USUARIOS ====================

export const adminUsuariosAPI = {
  async getAll(params = {}) {
    // Limpiar parámetros undefined o null
    const cleanParams = {};
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        cleanParams[key] = params[key];
      }
    });
    
    const queryString = new URLSearchParams(cleanParams).toString();
    const url = `${API_ENDPOINTS.admin.usuarios}${queryString ? `?${queryString}` : ''}`;
    
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || `Error ${res.status}`);
    }
    return res.json();
  },

  async create(usuarioData) {
    const res = await fetch(API_ENDPOINTS.admin.usuarios, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(usuarioData),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al crear usuario');
    }
    return res.json();
  },

  async update(id, usuarioData) {
    const res = await fetch(`${API_ENDPOINTS.admin.usuarios}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(usuarioData),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al actualizar usuario');
    }
    return res.json();
  },

  async delete(id, hardDelete = false) {
    const res = await fetch(`${API_ENDPOINTS.admin.usuarios}/${id}?hard_delete=${hardDelete}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || 'Error al eliminar usuario');
    }
    return res.json();
  },
};