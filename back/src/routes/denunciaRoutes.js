import { Router } from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { optionalAuth } from '../middlewares/optionalAuthMiddleware.js'; // 👈 NUEVO
import { authorize } from '../middlewares/roleMiddleware.js';
import { normalizarBody, validarCampos, validarHoneypot, validarCaptcha, verificarDuplicados } from '../middlewares/denunciaMiddleware.js';
import {
  crearDenuncia, recibirDenunciaWebhook, testDenunciaWebhook, obtenerDenuncia,
  listarDenuncias, actualizarEstado, obtenerEstadisticasDenuncias, webhookStatus
} from '../controllers/denunciaController.js';
import { supabase } from '../config/database.js';

const router = Router();

// ==================== RUTAS PÚBLICAS (sin autenticación) ====================
router.post('/webhook', recibirDenunciaWebhook);
router.get('/webhook-status', webhookStatus);
if (process.env.NODE_ENV !== 'production') router.post('/test', testDenunciaWebhook);

// ==================== RUTA PARA CREAR DENUNCIA (CON AUTENTICACIÓN OPCIONAL) ====================
// Usa optionalAuth: si hay token válido, guarda usuario_id; si no, sigue con null
router.post('/', optionalAuth, normalizarBody, validarHoneypot, validarCaptcha, validarCampos, verificarDuplicados, crearDenuncia);

// ==================== RUTA PARA MIS DENUNCIAS (REQUIERE AUTENTICACIÓN) ====================
router.get('/mis-denuncias', authenticate, async (req, res) => {
  try {
    console.log(`[mis-denuncias] Buscando denuncias para usuario: ${req.userId}`);

    const { data: denuncias, error } = await supabase
      .from('denuncias')
      .select('*')
      .eq('usuario_id', req.userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[mis-denuncias] Error Supabase:', error);
      throw error;
    }

    console.log(`[mis-denuncias] Encontradas ${denuncias?.length || 0} denuncias`);

    const denunciasFormateadas = (denuncias || []).map(d => {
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
        created_at: d.created_at,
        fechaRecepcion: d.created_at,
        fecha_incidente: d.fecha_incidente,
        responsable: d.responsable,
        telefono_contacto: d.telefono_contacto,
        notaAdmin: d.nota_admin || null
      };
    });
    
    res.json({ 
      success: true, 
      denuncias: denunciasFormateadas 
    });
  } catch (error) {
    console.error('[mis-denuncias] Error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// ==================== RUTAS PROTEGIDAS PARA ADMIN ====================
router.get('/estadisticas', authenticate, authorize(['admin', 'gobierno']), obtenerEstadisticasDenuncias);
router.get('/', authenticate, authorize(['admin', 'gobierno']), listarDenuncias);
router.patch('/:id/estado', authenticate, authorize(['admin', 'gobierno']), actualizarEstado);

// ==================== RUTA PÚBLICA PARA BUSCAR POR ID (DEBE IR AL FINAL) ====================
router.get('/:id', obtenerDenuncia);

export default router;