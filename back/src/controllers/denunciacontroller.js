import axios from 'axios';
import { getCollection } from '../models/denunciaModel.js';
import { ESTADOS_VALIDOS, SEVERIDAD_MAP } from '../models/denunciaConstants.js';

const N8N_WEBHOOK = process.env.N8N_WEBHOOK || 'http://192.168.0.45:5678/webhook/webhook-denuncias';

// ── POST /api/denuncias ───────────────────────────────────────────────────────
export async function crearDenuncia(req, res) {
  const b = req.body || {};

  let client;
  try {
    // Normalizar coordenadas
    let coordenadas = null;
    if (b.coordenadas && typeof b.coordenadas.lat === 'number') {
      coordenadas = {
        lat: parseFloat(b.coordenadas.lat.toFixed(6)),
        lng: parseFloat(b.coordenadas.lng.toFixed(6)),
      };
    }

    const urgenciaNorm = (b.urgencia || 'media').toLowerCase();
    const severidad    = SEVERIDAD_MAP[urgenciaNorm] ?? 2;
    const numeroLimpio = b.contacto ? b.contacto.replace(/\D/g, '') : null;
    const chatId       = numeroLimpio ? `${numeroLimpio}@c.us` : null;

    const payload = {
      fuente:      'web',
      chatId,
      from:        chatId,
      tipo:        b.tipo,
      descripcion: b.descripcion,
      ubicacion:   b.ubicacion,
      coordenadas,
      fechaHora:   b.fechaHora?.trim()   || null,
      responsable: b.responsable?.trim() || null,
      urgencia:    urgenciaNorm,
      severidad,
    };

    const response = await axios.post(N8N_WEBHOOK, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 12000,
    });

    const { idSeguimiento, mensaje } = response.data || {};

    if (!idSeguimiento) {
      console.error('[crearDenuncia] n8n sin idSeguimiento:', response.data);
      return res.status(502).json({
        success: false,
        error: 'El sistema procesó la denuncia pero no devolvió un ID. Contacta soporte.',
      });
    }

    return res.status(201).json({
      success: true,
      idSeguimiento,
      mensaje: mensaje || 'Denuncia registrada correctamente',
    });

  } catch (error) {
    console.error('[crearDenuncia] Error:', error.message);
    return res.status(502).json({
      success: false,
      error: 'No se pudo procesar la denuncia. Intenta de nuevo.',
    });
  } finally {
    if (client) await client.close().catch(() => {});
  }
}

// ── GET /api/denuncias/:id ────────────────────────────────────────────────────
export async function obtenerDenuncia(req, res) {
  const { id } = req.params;

  if (!id.match(/^ECO-\d{6}-[A-Z0-9]{4,}$/i)) {
    return res.status(400).json({
      success: false,
      error: 'Formato de ID inválido. Ejemplo: ECO-202602-XXXXXX',
    });
  }

  let client;
  try {
    const { client: c, col } = await getCollection('denuncias');
    client = c;

    const denuncia = await col.findOne(
      { idSeguimiento: id.toUpperCase() },
      { projection: { mensajeConfirmacion: 0, historialCompleto: 0, _id: 0 } }
    );

    if (!denuncia) {
      return res.status(404).json({
        success: false,
        error: 'Denuncia no encontrada. Verifica tu ID de seguimiento.',
      });
    }

    return res.json({ success: true, denuncia });

  } catch (error) {
    console.error('[obtenerDenuncia] Error MongoDB:', error.message);
    return res.status(500).json({ success: false, error: 'Error al consultar la denuncia.' });
  } finally {
    if (client) await client.close().catch(() => {});
  }
}

// ── GET /api/denuncias ────────────────────────────────────────────────────────
export async function listarDenuncias(req, res) {
  const { estado, fuente, urgencia, page = 1, limit = 20 } = req.query;

  const filtro = {};
  if (estado)   filtro.estado   = estado;
  if (fuente)   filtro.fuente   = fuente;
  if (urgencia) filtro.urgencia = urgencia;

  let client;
  try {
    const { client: c, col } = await getCollection('denuncias');
    client = c;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [docs, total] = await Promise.all([
      col
        .find(filtro, { projection: { mensajeConfirmacion: 0, historialCompleto: 0, _id: 0 } })
        .sort({ fechaRecepcion: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .toArray(),
      col.countDocuments(filtro),
    ]);

    return res.json({
      success:   true,
      total,
      page:      parseInt(page),
      pages:     Math.ceil(total / parseInt(limit)),
      denuncias: docs,
    });

  } catch (error) {
    console.error('[listarDenuncias] Error MongoDB:', error.message);
    return res.status(500).json({ success: false, error: 'Error al listar denuncias.' });
  } finally {
    if (client) await client.close().catch(() => {});
  }
}

// ── PATCH /api/denuncias/:id/estado ──────────────────────────────────────────
export async function actualizarEstado(req, res) {
  const { id }           = req.params;
  const { estado, nota } = req.body || {};

  if (!ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      success: false,
      error: `Estado inválido. Valores: ${ESTADOS_VALIDOS.join(', ')}`,
    });
  }

  let client;
  try {
    const { client: c, col } = await getCollection('denuncias');
    client = c;

    const result = await col.updateOne(
      { idSeguimiento: id.toUpperCase() },
      { $set: {
        estado,
        fechaActualizacion: new Date().toISOString(),
        ...(nota ? { notaAdmin: nota.trim() } : {}),
      }}
    );

    if (result.matchedCount === 0)
      return res.status(404).json({ success: false, error: 'Denuncia no encontrada.' });

    return res.json({ success: true, mensaje: `Estado actualizado a '${estado}'` });

  } catch (error) {
    console.error('[actualizarEstado] Error MongoDB:', error.message);
    return res.status(500).json({ success: false, error: 'Error al actualizar estado.' });
  } finally {
    if (client) await client.close().catch(() => {});
  }
}

// ── GET /api/health ───────────────────────────────────────────────────────────
export async function healthCheck(_req, res) {
  let mongoStatus = 'ok';
  let client;
  try {
    const { client: c, col } = await getCollection('denuncias');
    client = c;
    await col.findOne({}, { projection: { _id: 1 } });
  } catch {
    mongoStatus = 'error';
  } finally {
    if (client) await client.close().catch(() => {});
  }

  res.json({
    status:    mongoStatus === 'ok' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    services:  { mongo: mongoStatus, n8n: N8N_WEBHOOK },
  });
}