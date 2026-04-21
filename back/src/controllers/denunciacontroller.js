import axios from 'axios';
import { supabase } from '../config/database.js';
import { ESTADOS_VALIDOS, SEVERIDAD_MAP } from '../models/denunciaConstants.js';

const N8N_WEBHOOK = process.env.N8N_WEBHOOK || 'http://192.168.0.45:5678/webhook/webhook-denuncias';
const N8N_ALERTAS_WEBHOOK = process.env.N8N_ALERTAS_WEBHOOK || 'http://192.168.0.45:5678/webhook/alertas';

export async function crearDenuncia(req, res) {
  const b = req.body || {};

  console.log('[crearDenuncia] Datos recibidos del frontend:', {
    tipo: b.tipo,
    descripcion: b.descripcion,
    ubicacion: b.ubicacion,
    fechaHora: b.fechaHora,
    responsable: b.responsable,
    urgencia: b.urgencia,
    contacto: b.contacto,
    coordenadas: b.coordenadas,
    usuario_id: req.userId
  });

  try {
    let coordenadas = null;
    if (b.coordenadas && typeof b.coordenadas.lat === 'number') {
      coordenadas = {
        lat: parseFloat(b.coordenadas.lat.toFixed(6)),
        lng: parseFloat(b.coordenadas.lng.toFixed(6)),
      };
    }

    const urgenciaNorm = (b.urgencia || 'media').toLowerCase();
    const severidad = SEVERIDAD_MAP[urgenciaNorm] ?? 2;
    const numeroLimpio = b.contacto ? b.contacto.replace(/\D/g, '') : null;
    const chatId = numeroLimpio ? `${numeroLimpio}@c.us` : null;

    const payload = {
      fuente: 'web',
      chatId,
      from: chatId,
      tipo: b.tipo,
      descripcion: b.descripcion,
      ubicacion: b.ubicacion,
      coordenadas,
      fechaHora: b.fechaHora?.trim() || null,
      responsable: b.responsable?.trim() || null,
      urgencia: urgenciaNorm,
      severidad,
      usuario_id: req.userId || null
    };

    console.log('[crearDenuncia] Enviando a n8n:', JSON.stringify(payload, null, 2));

    const response = await axios.post(N8N_WEBHOOK, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    console.log('[crearDenuncia] Respuesta de n8n:', response.data);

    const { folio, idSeguimiento, mensaje } = response.data || {};

    if (!folio && !idSeguimiento) {
      console.error('[crearDenuncia] n8n no devolvió folio ni idSeguimiento:', response.data);
      return res.status(502).json({
        success: false,
        error: 'El sistema procesó la denuncia pero no devolvió un ID. Contacta soporte.',
      });
    }

    return res.status(201).json({
      success: true,
      idSeguimiento: folio || idSeguimiento,
      mensaje: mensaje || 'Denuncia registrada correctamente',
    });

  } catch (error) {
    console.error('[crearDenuncia] Error:', error.message);
    if (error.response) {
      console.error('[crearDenuncia] Respuesta de error de n8n:', error.response.data);
    }
    return res.status(502).json({
      success: false,
      error: 'No se pudo procesar la denuncia. Intenta de nuevo.',
    });
  }
}

export async function recibirDenunciaWebhook(req, res) {
  try {
    const denuncia = req.body;
    
    console.log('[recibirDenunciaWebhook] Datos recibidos de n8n:', {
      folio: denuncia.folio,
      tipo: denuncia.tipo,
      fecha_incidente: denuncia.fecha_incidente,
      responsable: denuncia.responsable,
      usuario_id: denuncia.usuario_id
    });
    
    if (!denuncia.folio && !denuncia.idSeguimiento) {
      return res.status(400).json({ success: false, error: 'Falta folio o idSeguimiento' });
    }

    const ubicacionWKT = denuncia.coordenadas 
      ? `POINT(${denuncia.coordenadas.lng} ${denuncia.coordenadas.lat})`
      : null;

    const denunciaSupabase = {
      folio: denuncia.folio || denuncia.idSeguimiento,
      tipo: denuncia.tipo,
      descripcion: denuncia.descripcion,
      direccion: denuncia.direccion || denuncia.ubicacion,
      ubicacion: ubicacionWKT,
      fecha_incidente: denuncia.fecha_incidente || denuncia.fechaHora || null,
      responsable: denuncia.responsable || null,
      urgencia: denuncia.urgencia || 'media',
      telefono_contacto: denuncia.telefono_contacto || denuncia.chatId?.replace('@c.us', '') || null,
      estado: denuncia.estado || 'pendiente',
      usuario_id: denuncia.usuario_id || null,
      created_at: new Date().toISOString()
    };

    console.log('[recibirDenunciaWebhook] Guardando en Supabase:', denunciaSupabase);

    const { data, error } = await supabase
      .from('denuncias')
      .insert([denunciaSupabase])
      .select();

    if (error) {
      console.error('[recibirDenunciaWebhook] Error Supabase:', error);
      throw error;
    }

    console.log(`[webhook] Denuncia recibida en Supabase: ${denunciaSupabase.folio}`);
    
    res.json({ 
      success: true, 
      message: 'Denuncia recibida correctamente', 
      id: denunciaSupabase.folio 
    });
    
  } catch (error) {
    console.error('[recibirDenunciaWebhook] Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function obtenerDenuncia(req, res) {
  const { id } = req.params;

  console.log(`[obtenerDenuncia] Buscando denuncia con ID: ${id}`);

  if (id === 'mis-denuncias' || id === 'estadisticas') {
    return res.status(404).json({ success: false, error: 'Ruta no encontrada' });
  }

  const idPattern = /^ECO-\d{6}-[A-Z0-9]{4,}$/i;
  
  if (!idPattern.test(id)) {
    console.log(`[obtenerDenuncia] Formato inválido: ${id}`);
    return res.status(400).json({
      success: false,
      error: 'Formato de ID inválido. Ejemplo: ECO-202602-XXXXXX',
    });
  }

  try {
    const { data: denuncia, error } = await supabase
      .from('denuncias')
      .select('*')
      .eq('folio', id.toUpperCase())
      .single();

    if (error || !denuncia) {
      console.log(`[obtenerDenuncia] No encontrada en Supabase: ${id}`);
      return res.status(404).json({
        success: false,
        error: 'Denuncia no encontrada. Verifica tu ID de seguimiento.',
      });
    }

    console.log(`[obtenerDenuncia] Encontrada en Supabase: ${denuncia.folio}`);
    
    let coordenadas = null;
    if (denuncia.ubicacion) {
      const coordsMatch = denuncia.ubicacion.match(/POINT\(([-\d.]+) ([-+\d.]+)\)/);
      if (coordsMatch) {
        coordenadas = {
          lng: parseFloat(coordsMatch[1]),
          lat: parseFloat(coordsMatch[2])
        };
      }
    }

    const denunciaFormateada = {
      idSeguimiento: denuncia.folio,
      folio: denuncia.folio,
      tipo: denuncia.tipo,
      descripcion: denuncia.descripcion,
      ubicacion: denuncia.direccion,
      coordenadas: coordenadas,
      urgencia: denuncia.urgencia,
      estado: denuncia.estado,
      fechaRecepcion: denuncia.created_at,
      fecha_incidente: denuncia.fecha_incidente,
      responsable: denuncia.responsable,
      telefono_contacto: denuncia.telefono_contacto,
      notaAdmin: denuncia.nota_admin || null,
      created_at: denuncia.created_at
    };

    return res.json({ success: true, denuncia: denunciaFormateada });

  } catch (error) {
    console.error('[obtenerDenuncia] Error:', error.message);
    return res.status(500).json({ 
      success: false, 
      error: 'Error al consultar la denuncia.' 
    });
  }
}

export async function listarDenuncias(req, res) {
  const { estado, urgencia, page = 1, limit = 20 } = req.query;

  try {
    let query = supabase
      .from('denuncias')
      .select('*', { count: 'exact' });

    if (estado) query = query.eq('estado', estado);
    if (urgencia) query = query.eq('urgencia', urgencia);

    const from = (parseInt(page) - 1) * parseInt(limit);
    const to = from + parseInt(limit) - 1;

    const { data: denuncias, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    const denunciasFormateadas = denuncias.map(d => {
      let coordenadas = null;
      if (d.ubicacion) {
        const coordsMatch = d.ubicacion.match(/POINT\(([-\d.]+) ([-+\d.]+)\)/);
        if (coordsMatch) {
          coordenadas = {
            lng: parseFloat(coordsMatch[1]),
            lat: parseFloat(coordsMatch[2])
          };
        }
      }

      return {
        id: d.id,
        idSeguimiento: d.folio,
        folio: d.folio,
        tipo: d.tipo,
        descripcion: d.descripcion,
        ubicacion: d.direccion,
        coordenadas: coordenadas,
        urgencia: d.urgencia,
        estado: d.estado,
        fechaRecepcion: d.created_at,
        telefonoContacto: d.telefono_contacto,
        usuario_id: d.usuario_id,
        fecha_incidente: d.fecha_incidente,
        responsable: d.responsable
      };
    });

    return res.json({
      success: true,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / parseInt(limit)),
      denuncias: denunciasFormateadas,
    });

  } catch (error) {
    console.error('[listarDenuncias] Error:', error.message);
    return res.status(500).json({ success: false, error: 'Error al listar denuncias.' });
  }
}

export async function actualizarEstado(req, res) {
  const { id } = req.params;
  const { estado, nota, notificarUsuario, responsable, responsable_id } = req.body || {};

  console.log('[actualizarEstado] Datos recibidos:', {
    id,
    estado,
    nota,
    responsable,
    responsable_id,
    notificarUsuario
  });

  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      success: false,
      error: `Estado inválido. Valores: ${ESTADOS_VALIDOS.join(', ')}`,
    });
  }

  try {
    const updates = {};
    
    if (estado !== undefined) updates.estado = estado;
    if (nota !== undefined) updates.nota = nota;
    if (responsable !== undefined) updates.responsable = responsable;
    if (responsable_id !== undefined) updates.responsable_id = responsable_id;
    if (Object.keys(updates).length > 0) updates.updated_at = new Date().toISOString();

    console.log('[actualizarEstado] Actualizando con:', updates);

    // Buscar por folio O por idseguimiento (minúsculas)
    const { data, error } = await supabase
      .from('denuncias')
      .update(updates)
      .or(`folio.eq.${id.toUpperCase()},idseguimiento.eq.${id.toUpperCase()}`)
      .select();

    console.log('[actualizarEstado] Resultado Supabase:', { data, error });

    if (error) {
      console.error('[actualizarEstado] Error Supabase:', error);
      return res.status(500).json({ success: false, error: error.message });
    }

    if (!data || data.length === 0) {
      console.log('[actualizarEstado] No se encontró denuncia con ID:', id);
      return res.status(404).json({ success: false, error: 'Denuncia no encontrada.' });
    }

    if (notificarUsuario && data[0].telefono_contacto) {
      await axios.post(N8N_ALERTAS_WEBHOOK, {
        tipo: 'ACTUALIZACION_DENUNCIA',
        chatId: `${data[0].telefono_contacto.replace(/\D/g, '')}@c.us`,
        folio: data[0].folio,
        estado: estado || 'ACTUALIZADA',
        mensaje: `Tu denuncia ${data[0].folio} ha sido actualizada. ${nota ? `Nota: ${nota}` : ''}`,
        timestamp: new Date().toISOString()
      }).catch(e => console.error('[actualizarEstado] Error notificando:', e.message));
    }

    return res.json({ 
      success: true, 
      mensaje: 'Denuncia actualizada correctamente',
      denuncia: data[0],
      notificado: notificarUsuario || false
    });

  } catch (error) {
    console.error('[actualizarEstado] Error:', error.message);
    return res.status(500).json({ success: false, error: 'Error al actualizar estado.' });
  }
}

export async function obtenerEstadisticasDenuncias(req, res) {
  try {
    const hoy = new Date();
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    inicioSemana.setHours(0, 0, 0, 0);
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    const { data: denuncias, error } = await supabase
      .from('denuncias')
      .select('*');

    if (error) throw error;

    const total = denuncias.length;
    const pendientes = denuncias.filter(d => d.estado === 'pendiente').length;
    const enProceso = denuncias.filter(d => d.estado === 'en_proceso').length;
    const atendidas = denuncias.filter(d => d.estado === 'atendida').length;
    const criticas = denuncias.filter(d => d.urgencia === 'crítica').length;

    const porTipo = {};
    denuncias.forEach(d => {
      porTipo[d.tipo] = (porTipo[d.tipo] || 0) + 1;
    });

    const porUrgencia = {};
    denuncias.forEach(d => {
      porUrgencia[d.urgencia] = (porUrgencia[d.urgencia] || 0) + 1;
    });

    const ultimaSemana = denuncias.filter(d => new Date(d.created_at) >= inicioSemana).length;
    const esteMes = denuncias.filter(d => new Date(d.created_at) >= inicioMes).length;

    res.json({
      success: true,
      estadisticas: {
        total, pendientes, enProceso, atendidas, criticas,
        tasaResolucion: total > 0 ? ((atendidas / total) * 100).toFixed(1) : 0,
        porTipo,
        porUrgencia,
        ultimaSemana, esteMes
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[obtenerEstadisticasDenuncias] Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function testDenunciaWebhook(req, res) {
  try {
    const testPayload = {
      fuente: 'test',
      folio: `TEST-${Date.now()}`,
      tipo: 'Contaminación del aire',
      descripcion: 'Esta es una denuncia de prueba',
      direccion: 'Calle de prueba 123',
      coordenadas: { lat: 19.4326, lng: -99.1332 },
      urgencia: 'media',
      telefono_contacto: '5512345678',
      estado: 'pendiente'
    };
    
    const response = await axios.post(N8N_WEBHOOK, testPayload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });
    
    res.json({ success: true, message: 'Test enviado a n8n', response: response.data });
    
  } catch (error) {
    console.error('[testDenunciaWebhook] Error:', error);
    res.status(500).json({ success: false, error: error.message, details: error.response?.data });
  }
}

export async function webhookStatus(req, res) {
  try {
    const response = await axios.get(N8N_WEBHOOK.replace('/webhook-denuncias', '/health'), { timeout: 5000 });
    res.json({ success: true, n8n_status: response.status === 200 ? 'online' : 'degraded', n8n_response: response.data, timestamp: new Date().toISOString() });
  } catch (error) {
    res.json({ success: false, n8n_status: 'offline', error: error.message, timestamp: new Date().toISOString() });
  }
}

export async function healthCheck(_req, res) {
  try {
    const { data, error } = await supabase.from('denuncias').select('count', { count: 'exact', head: true });
    
    res.json({ 
      status: !error ? 'ok' : 'degraded', 
      timestamp: new Date().toISOString(), 
      services: { 
        supabase: !error ? 'ok' : 'error',
        n8n: N8N_WEBHOOK 
      } 
    });
  } catch (error) {
    res.json({ 
      status: 'degraded', 
      timestamp: new Date().toISOString(), 
      services: { 
        supabase: 'error',
        n8n: N8N_WEBHOOK 
      } 
    });
  }
}