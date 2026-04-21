// src/services/denunciaService.js
import { API_ENDPOINTS, getAuthHeaders } from '../config/api';
import { USE_REAL_API } from '../context/authContext';

// ── Genera captcha matemático para el backend ─────────────────────────────────
export const generateCaptcha = () => {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  return { a, b, result: a + b };
};

// ── fetchJSON con clasificación de errores ────────────────────────────────────
async function fetchJSON(url, options = {}) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    const err = new Error('Sin conexión. Verifica tu red e intenta de nuevo.');
    err.type = 'network';
    throw err;
  }

  let data;
  try {
    data = await res.json();
  } catch {
    const err = new Error(`El servidor respondió con un formato inesperado (${res.status}).`);
    err.type = 'parse';
    err.status = res.status;
    throw err;
  }

  if (!res.ok) {
    const message = data.error || data.message || `Error del servidor (${res.status}).`;
    const err = new Error(message);
    err.type = 'http';
    err.status = res.status;
    err.fieldErrors = data.fieldErrors || null;
    err.serverMessage = message;
    throw err;
  }

  return data;
}

function generarIdMock() {
  const fecha  = new Date();
  const anio   = fecha.getFullYear();
  const mes    = String(fecha.getMonth() + 1).padStart(2, '0');
  const sufijo = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ECO-${anio}${mes}-${sufijo}`;
}

export const denunciaService = {
  async crearDenuncia(data) {
    if (!USE_REAL_API) {
      await new Promise(r => setTimeout(r, 800));
      const idSeguimiento = generarIdMock();
      return {
        mensaje: 'Tu denuncia ha sido registrada correctamente. Las autoridades la revisarán en un plazo de 48 horas.',
        idSeguimiento,
        denuncia: {
          idSeguimiento,
          tipo: data.tipo,
          descripcion: data.descripcion,
          ubicacion: data.ubicacion,
          urgencia: data.urgencia,
          estado: 'nueva',
          fechaRecepcion: new Date().toISOString(),
          fuente: 'web',
        },
      };
    }

    const captcha = data._captchaA !== undefined
      ? { a: data._captchaA, b: data._captchaB, result: data._captcha }
      : generateCaptcha();

    const payload = {
      // Campos del formulario
      tipo:        data.tipo,
      descripcion: data.descripcion,
      ubicacion:   data.ubicacion,
      urgencia:    data.urgencia   || 'media',
      contacto:    data.contacto   || '',
      coordenadas: data.coordenadas || undefined,
      evidencia:   data.evidencia  || undefined,
      
      // 👇 IMPORTANTE: Agregar estos campos
      fechaHora:   data.fechaHora   || null,      // ← Fecha y hora del incidente
      responsable: data.responsable || null,      // ← Empresa/persona responsable
      usuario_id:  data.usuario_id  || null,      // ← Usuario autenticado

      // Captcha
      _captchaA: captcha.a,
      _captchaB: captcha.b,
      _captcha:  captcha.result,

      // Honeypot
      _hp: '',
    };

    console.log('[denunciaService] Enviando denuncia:', { 
      tipo: payload.tipo,
      fechaHora: payload.fechaHora,
      responsable: payload.responsable,
      usuario_id: payload.usuario_id
    });

    return fetchJSON(API_ENDPOINTS.denuncias, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async obtenerDenuncia(id) {
    return fetchJSON(`${API_ENDPOINTS.denuncias}/${id}`, {
      headers: getAuthHeaders(),
    });
  },

  async listarDenuncias({ estado, fuente, urgencia, page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams();
    if (estado)   params.append('estado',   estado);
    if (fuente)   params.append('fuente',   fuente);
    if (urgencia) params.append('urgencia', urgencia);
    params.append('page',  page);
    params.append('limit', limit);

    return fetchJSON(`${API_ENDPOINTS.denuncias}?${params}`, {
      headers: getAuthHeaders(),
    });
  },

  async actualizarEstado(id, estado, nota = '') {
    return fetchJSON(`${API_ENDPOINTS.denuncias}/${id}/estado`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ estado, nota }),
    });
  },

  async healthCheck() {
    return fetchJSON(`${API_ENDPOINTS.base}/health`);
  },

  generateCaptcha,
};