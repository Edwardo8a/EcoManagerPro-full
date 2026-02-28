// src/services/denunciaService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

// Genera números aleatorios para el captcha matemático
const generateCaptcha = () => {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  return { a, b, result: a + b };
};

export const denunciaService = {
  // Crear una nueva denuncia
  async crearDenuncia(data) {
    try {
      const res = await fetch(API_ENDPOINTS.denuncias, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const responseData = await res.json();
      
      if (!res.ok) {
        throw {
          status: res.status,
          ...responseData
        };
      }

      return responseData;
    } catch (error) {
      console.error('Error en denunciaService.crearDenuncia:', error);
      throw error;
    }
  },

  // Obtener una denuncia por ID de seguimiento
  async obtenerDenuncia(id) {
    try {
      const res = await fetch(`${API_ENDPOINTS.denuncias}/${id}`, {
        headers: getAuthHeaders(),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw {
          status: res.status,
          ...data
        };
      }

      return data;
    } catch (error) {
      console.error('Error en denunciaService.obtenerDenuncia:', error);
      throw error;
    }
  },

  // Listar denuncias (con filtros opcionales)
  async listarDenuncias({ estado, fuente, urgencia, page = 1, limit = 20 } = {}) {
    try {
      const params = new URLSearchParams();
      if (estado) params.append('estado', estado);
      if (fuente) params.append('fuente', fuente);
      if (urgencia) params.append('urgencia', urgencia);
      params.append('page', page);
      params.append('limit', limit);

      const res = await fetch(`${API_ENDPOINTS.denuncias}?${params}`, {
        headers: getAuthHeaders(),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw {
          status: res.status,
          ...data
        };
      }

      return data;
    } catch (error) {
      console.error('Error en denunciaService.listarDenuncias:', error);
      throw error;
    }
  },

  // Actualizar estado de una denuncia
  async actualizarEstado(id, estado, nota = '') {
    try {
      const res = await fetch(`${API_ENDPOINTS.denuncias}/${id}/estado`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ estado, nota }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw {
          status: res.status,
          ...data
        };
      }

      return data;
    } catch (error) {
      console.error('Error en denunciaService.actualizarEstado:', error);
      throw error;
    }
  },

  // Health check
  async healthCheck() {
    try {
      const res = await fetch(`${API_ENDPOINTS.base}/health`);
      return await res.json();
    } catch (error) {
      console.error('Error en health check:', error);
      throw error;
    }
  },

  // Utilidad para generar captcha (para el frontend)
  generateCaptcha,
};