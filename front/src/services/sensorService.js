// front/src/services/sensorService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

const TIMEOUT_MS = 10000; // 10 segundos

const fetchWithTimeout = (url, options = {}, timeoutMs = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

/**
 * Normaliza los datos del backend para que coincidan con la estructura
 * esperada por el frontend (DashboardPage, CiudadanoDashboard, etc.)
 */
const normalizeMarker = (marker) => {
  return {
    ...marker,
    // El backend envía 'tipo', el frontend espera 'type'
    type: marker.tipo || marker.type || 'sensor',
    // Asegurar que status esté en mayúsculas
    status: marker.status?.toUpperCase() || 'BUENO',
    // Coordenadas: el backend envía ubicacion con lat/lng
    position: marker.ubicacion
      ? [marker.ubicacion.lat, marker.ubicacion.lng]
      : marker.position || [20.3880, -99.9574],
    // Nombre para mostrar en popups
    name: marker.nombre || marker.codigo || 'Sensor',
    // Mediciones para determinar estado
    mediciones: marker.mediciones || [],
    // Datos de empresa si aplica
    empresa: marker.empresa || null,
    zona: marker.zona || null,
  };
};

export const sensorService = {
  /**
   * Obtiene los datos completos para el dashboard/mapa
   * Endpoint: GET /api/dashboard
   */
  async getDashboardData() {
    try {
      const res = await fetchWithTimeout(
        API_ENDPOINTS.dashboard,
        { headers: getAuthHeaders() },
        TIMEOUT_MS
      );

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || `Error ${res.status} al cargar dashboard`);
      }

      const data = await res.json();
      console.log('📊 Datos del dashboard:', data);

      // Normalizar markers
      const normalizedMarkers = (data.markers || []).map(normalizeMarker);

      return {
        markers: normalizedMarkers,
        stats: data.stats || {
          total: 0,
          bueno: 0,
          moderado: 0,
          alto: 0,
          critico: 0,
        },
        zonas: data.zonas || [],
      };
    } catch (error) {
      console.error('❌ Error en getDashboardData:', error);
      throw error;
    }
  },

  /**
   * Obtiene el historial de un sensor específico
   * Endpoint: GET /api/dashboard/sensor/:id/history
   */
  async getSensorHistory(sensorId, params = {}) {
    const queryParams = new URLSearchParams(params).toString();
    const url = `${API_ENDPOINTS.dashboard}/sensor/${sensorId}/history${queryParams ? `?${queryParams}` : ''}`;

    const res = await fetchWithTimeout(url, { headers: getAuthHeaders() });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.error || `Error ${res.status}`);
    }
    return res.json();
  },
};