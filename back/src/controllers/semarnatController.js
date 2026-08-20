// =====================================================
// semarnatController.js - CONTROLADOR CÉDULA DE OPERACIÓN ANUAL (SEMARNAT / COA)
// =====================================================
import { supabase } from '../config/database.js';

/**
 * 1. Empresa envía reporte SEMARNAT (COA)
 * POST /api/semarnat/reportes
 */
export async function crearReporteSemarnat(req, res) {
  try {
    const {
      periodo,
      norma_aplicable,
      tipo_emision,
      volumen_anual,
      unidad_medida,
      cumple_limites,
      plan_manejo_descripcion,
      archivo_evidencia_url,
      empresa_id
    } = req.body;

    if (!periodo || !norma_aplicable || !tipo_emision || !volumen_anual) {
      return res.status(400).json({
        success: false,
        error: 'Campos requeridos faltantes: periodo, norma_aplicable, tipo_emision, volumen_anual'
      });
    }

    // Generar Folio Oficial SEMARNAT
    const folioSemarnat = `SEMARNAT-COA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Buscar empresa_id del usuario logueado si no viene en body
    let targetEmpresaId = empresa_id;
    if (!targetEmpresaId && req.userId) {
      const { data: usuario } = await supabase
        .from('usuarios')
        .select('empresa_id')
        .eq('id', req.userId)
        .single();
      targetEmpresaId = usuario?.empresa_id || null;
    }

    const nuevoReporte = {
      empresa_id: targetEmpresaId,
      usuario_id: req.userId || null,
      periodo,
      folio_semarnat: folioSemarnat,
      norma_aplicable,
      tipo_emision,
      volumen_anual: parseFloat(volumen_anual),
      unidad_medida: unidad_medida || 'ton/año',
      cumple_limites: cumple_limites !== undefined ? cumple_limites : true,
      plan_manejo_descripcion: plan_manejo_descripcion || '',
      archivo_evidencia_url: archivo_evidencia_url || null,
      estado: 'pendiente_revision',
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('reportes_semarnat')
      .insert([nuevoReporte])
      .select();

    if (error) throw error;

    return res.status(201).json({
      success: true,
      message: 'Cédula de Operación Anual (SEMARNAT) registrada exitosamente',
      reporte: data[0]
    });

  } catch (error) {
    console.error('[crearReporteSemarnat] Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * 2. Empresa consulta sus reportes SEMARNAT
 * GET /api/semarnat/mis-reportes
 */
export async function obtenerMisReportesSemarnat(req, res) {
  try {
    const { data: usuario } = await supabase
      .from('usuarios')
      .select('empresa_id')
      .eq('id', req.userId)
      .single();

    let query = supabase.from('reportes_semarnat').select('*, empresa:empresas(nombre, rfc)');

    if (usuario?.empresa_id) {
      query = query.eq('empresa_id', usuario.empresa_id);
    } else {
      query = query.eq('usuario_id', req.userId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      reportes: data || []
    });

  } catch (error) {
    console.error('[obtenerMisReportesSemarnat] Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * 3. Gobierno/Admin consulta TODOS los reportes SEMARNAT para revisar
 * GET /api/semarnat/admin/reportes
 */
export async function obtenerReportesAdminSemarnat(req, res) {
  try {
    const { data, error } = await supabase
      .from('reportes_semarnat')
      .select('*, empresa:empresas(nombre, rfc, giro)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      total: data?.length || 0,
      reportes: data || []
    });

  } catch (error) {
    console.error('[obtenerReportesAdminSemarnat] Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * 4. Gobierno/Admin Aprueba o Rechaza reporte SEMARNAT
 * PUT /api/semarnat/admin/reportes/:id/revisar
 */
export async function revisarReporteAdminSemarnat(req, res) {
  try {
    const { id } = req.params;
    const { estado, nota_gobierno } = req.body;

    if (!['aprobado', 'rechazado', 'pendiente_revision'].includes(estado)) {
      return res.status(400).json({
        success: false,
        error: 'Estado inválido. Debe ser "aprobado", "rechazado" o "pendiente_revision"'
      });
    }

    const updates = {
      estado,
      nota_gobierno: nota_gobierno || '',
      aprobado_por: req.userId || null,
      fecha_revision: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('reportes_semarnat')
      .update(updates)
      .eq('id', id)
      .select();

    if (error) throw error;

    return res.json({
      success: true,
      message: `Reporte SEMARNAT actualizado a "${estado}"`,
      reporte: data[0]
    });

  } catch (error) {
    console.error('[revisarReporteAdminSemarnat] Error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
