import { TIPOS_VALIDOS, URGENCIAS_VALIDAS, SEVERIDAD_MAP } from '../models/denunciaConstants.js';
import { getCollection } from '../models/denunciaModel.js';

// ── Normalizar body antes de validar ─────────────────────────────────────────
export function normalizarBody(req, _res, next) {
  const b = req.body || {};
  if (b.tipo)        b.tipo        = b.tipo.trim();
  if (b.descripcion) b.descripcion = b.descripcion.trim();
  if (b.ubicacion)   b.ubicacion   = b.ubicacion.trim();
  if (b.urgencia)    b.urgencia    = b.urgencia.toLowerCase().trim();
  if (b.contacto)    b.contacto    = b.contacto.trim();
  next();
}

// ── Validar campos obligatorios y de formato ─────────────────────────────────
export function validarCampos(req, res, next) {
  const b = req.body || {};
  const fieldErrors = {};

  // Obligatorios
  if (!b.tipo)
    fieldErrors.tipo = 'El tipo de daño es obligatorio.';
  if (!b.descripcion || b.descripcion.length < 10)
    fieldErrors.descripcion = 'La descripción debe tener al menos 10 caracteres.';
  if (!b.ubicacion || b.ubicacion.length < 3)
    fieldErrors.ubicacion = 'La ubicación es obligatoria.';

  // Tipo contra lista blanca
  if (b.tipo && !TIPOS_VALIDOS.includes(b.tipo))
    fieldErrors.tipo = `Tipo inválido. Valores permitidos: ${TIPOS_VALIDOS.join(', ')}`;

  // Urgencia contra lista blanca
  if (b.urgencia && !URGENCIAS_VALIDAS.includes(b.urgencia))
    fieldErrors.urgencia = `Urgencia inválida. Valores: ${URGENCIAS_VALIDAS.join(', ')}`;

  // Contacto: 10–13 dígitos
  if (b.contacto) {
    const soloDigitos = b.contacto.replace(/\D/g, '');
    if (soloDigitos.length < 10 || soloDigitos.length > 13)
      fieldErrors.contacto = 'El número de contacto debe tener entre 10 y 13 dígitos.';
  }

  // Coordenadas
  if (b.coordenadas) {
    const { lat, lng } = b.coordenadas;
    if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng))
      fieldErrors.coordenadas = 'Coordenadas inválidas.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Verifica los campos marcados e intenta de nuevo.',
      fieldErrors,
    });
  }
  next();
}

// ── Honeypot ─────────────────────────────────────────────────────────────────
export function validarHoneypot(req, res, next) {
  const b = req.body || {};
  if (b._hp && b._hp.trim().length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Verifica los campos marcados e intenta de nuevo.',
      fieldErrors: { _bot: 'Actividad sospechosa detectada.' },
    });
  }
  next();
}

// ── Captcha matemático ───────────────────────────────────────────────────────
export function validarCaptcha(req, res, next) {
  const b = req.body || {};
  const captchaA        = parseInt(b._captchaA, 10);
  const captchaB        = parseInt(b._captchaB, 10);
  const captchaRespUser = parseInt(b._captcha,  10);

  if (isNaN(captchaA) || isNaN(captchaB) || isNaN(captchaRespUser) ||
      captchaRespUser !== captchaA + captchaB) {
    return res.status(400).json({
      success: false,
      error: 'Verifica los campos marcados e intenta de nuevo.',
      fieldErrors: { captcha: 'Verificación humana incorrecta. Intenta de nuevo.' },
    });
  }
  next();
}

// ── Anti-duplicados (30 min) ─────────────────────────────────────────────────
export async function verificarDuplicados(req, res, next) {
  const b = req.body || {};
  if (!b.contacto) return next();

  let client;
  try {
    const soloDigitos = b.contacto.replace(/\D/g, '');
    const chatId      = `${soloDigitos}@c.us`;
    const hace30min   = new Date(Date.now() - 30 * 60 * 1000).toISOString();

    const { client: c, col } = await getCollection('denuncias');
    client = c;

    const duplicado = await col.findOne({
      chatId,
      tipo: b.tipo,
      ubicacion: { $regex: b.ubicacion.trim().substring(0, 30), $options: 'i' },
      fechaRecepcion: { $gte: hace30min },
    });

    if (duplicado) {
      return res.status(400).json({
        success: false,
        error: 'Verifica los campos marcados e intenta de nuevo.',
        fieldErrors: {
          duplicado:
            `Ya registraste una denuncia similar hace menos de 30 minutos (ID: ${duplicado.idSeguimiento}). ` +
            'Consulta su estado antes de volver a reportar.',
        },
      });
    }
    next();
  } catch (err) {
    console.warn('[verificarDuplicados] Error MongoDB:', err.message);
    next(); // No bloquear si falla la consulta
  } finally {
    if (client) await client.close().catch(() => {});
  }
}