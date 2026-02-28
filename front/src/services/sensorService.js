// front/src/services/sensorService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';

// ── Datos de demostración cuando el backend no está disponible ──
const MOCK_DASHBOARD = {
  markers: [],
  stats: {
    total: 0,
    bueno: 0,
    moderado: 0,
    alto: 0,
    critico: 0,
  },
  zonas: [],
};

const TIMEOUT_MS = 10000; // 10 segundos único timeout centralizado

const fetchWithTimeout = (url, options = {}, timeoutMs = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

export const sensorService = {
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
      return data;

    } catch (error) {
      if (error.name === 'AbortError') {
        // Re-lanzar para que DashboardPage muestre el error correctamente
        throw new Error('Tiempo de espera agotado. Verifica tu conexión o el servidor.');
      }
      console.warn('⚠️ Backend no disponible:', error.message);
      // Solo retorna mock si es un fallo de red (no timeout)
      return MOCK_DASHBOARD;
    }
  },
};