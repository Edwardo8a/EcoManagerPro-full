import { supabase } from '../config/database.js';
import { getAllEmpresas, getEmpresaById, getEmpresasByZona, getEmpresaByUserId } from '../models/EmpresaModel.js';
import { getSensoresByEmpresa } from '../models/SensorModel.js';
import { getUltimasMedicionesBySensores, getMedicionesHistoricasBySensores } from '../models/MedicionModel.js';

export const getAllEmpresasController = async (req, res) => {
  try {
    const empresas = await getAllEmpresas();
    res.json(empresas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getEmpresaByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const empresa = await getEmpresaById(id);
    if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
    res.json(empresa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const getEmpresasByZonaController = async (req, res) => {
  try {
    const { zonaId } = req.params;
    const empresas = await getEmpresasByZona(zonaId);
    res.json(empresas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== CONTROLADOR PÚBLICO PARA DENUNCIAS ====================

/**
 * Obtener empresas públicas (sin autenticación)
 * Para el selector de empresas en el formulario de denuncias
 * GET /api/empresas/publicas
 */
export const getEmpresasPublicasController = async (req, res) => {
  try {
    const { search, limit = 100 } = req.query;
    
    let query = supabase
      .from('empresas')
      .select('id, nombre, razon_social, rfc, giro')
      .eq('estatus', 'activa')
      .limit(parseInt(limit));
    
    if (search && search.trim()) {
      query = query.or(`nombre.ilike.%${search}%,razon_social.ilike.%${search}%,rfc.ilike.%${search}%`);
    }
    
    const { data, error } = await query.order('nombre');
    
    if (error) throw error;
    
    res.json({
      success: true,
      empresas: data || []
    });
  } catch (error) {
    console.error('[getEmpresasPublicasController] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== CONTROLADORES PARA EMPRESA DASHBOARD ====================

/**
 * Obtener métricas de una empresa (para su dashboard)
 * GET /api/empresas/:id/metricas
 */
export const getEmpresaMetricasController = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Obtener la empresa
    const empresa = await getEmpresaById(id);
    if (!empresa) {
      return res.status(404).json({ error: 'Empresa no encontrada' });
    }
    
    // 2. Obtener sensores de la empresa
    const sensores = await getSensoresByEmpresa(id);
    const sensorIds = sensores.map(s => s.id);
    
    if (sensorIds.length === 0) {
      // Empresa sin sensores
      return res.json({
        success: true,
        empresa,
        metricas: {
          pm25: 0,
          pm10: 0,
          o3: 0,
          no2: 0,
          co: 0,
          so2: 0,
          status: 'SIN_DATOS'
        },
        evolucion: [],
        comparativa: []
      });
    }
    
    // 3. Obtener últimas mediciones de los sensores
    const ultimasMediciones = await getUltimasMedicionesBySensores(sensorIds);
    
    // 4. Calcular promedios por contaminante
    const metricas = {
      pm25: 0,
      pm10: 0,
      o3: 0,
      no2: 0,
      co: 0,
      so2: 0
    };
    
    for (const m of ultimasMediciones) {
      const nombre = m.contaminante?.nombre?.toLowerCase();
      if (nombre === 'pm2.5') metricas.pm25 = m.valor;
      if (nombre === 'pm10') metricas.pm10 = m.valor;
      if (nombre === 'o₃' || nombre === 'ozono') metricas.o3 = m.valor;
      if (nombre === 'no₂' || nombre === 'no2') metricas.no2 = m.valor;
      if (nombre === 'co') metricas.co = m.valor;
      if (nombre === 'so₂' || nombre === 'so2') metricas.so2 = m.valor;
    }
    
    // 5. Calcular estado general basado en PM2.5
    let status = 'BUENO';
    if (metricas.pm25 > 150) status = 'CRITICO';
    else if (metricas.pm25 > 90) status = 'ALTO';
    else if (metricas.pm25 > 45) status = 'MODERADO';
    
    // 6. Obtener evolución de los últimos 30 días
    const medicionesHistoricas = await getMedicionesHistoricasBySensores(sensorIds, 30);
    
    // Agrupar por fecha
    const evolucionMap = new Map();
    for (const m of medicionesHistoricas) {
      const fecha = new Date(m.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
      const nombre = m.contaminante?.nombre?.toLowerCase();
      
      if (!evolucionMap.has(fecha)) {
        evolucionMap.set(fecha, { date: fecha, pm25: 0, pm10: 0, o3: 0 });
      }
      
      const entry = evolucionMap.get(fecha);
      if (nombre === 'pm2.5') entry.pm25 = m.valor;
      if (nombre === 'pm10') entry.pm10 = m.valor;
      if (nombre === 'o₃' || nombre === 'ozono') entry.o3 = m.valor;
    }
    
    const evolucion = Array.from(evolucionMap.values()).slice(-14);
    
    // 7. Obtener comparativa con el sector
    const { data: empresasMismoGiro, error: giroError } = await supabase
      .from('empresas')
      .select('id')
      .eq('giro', empresa.giro);
    
    let comparativa = [];
    if (!giroError && empresasMismoGiro && empresasMismoGiro.length > 0) {
      const otrasEmpresasIds = empresasMismoGiro.map(e => e.id).filter(eid => eid !== id);
      
      if (otrasEmpresasIds.length > 0) {
        // Obtener sensores de otras empresas
        const { data: otrosSensores, error: otrosSensoresError } = await supabase
          .from('sensores')
          .select('id')
          .in('empresa_id', otrasEmpresasIds);
        
        if (!otrosSensoresError && otrosSensores && otrosSensores.length > 0) {
          const otrosSensorIds = otrosSensores.map(s => s.id);
          const otrasMediciones = await getUltimasMedicionesBySensores(otrosSensorIds);
          
          let promedioSector = 0;
          let countSector = 0;
          
          for (const m of otrasMediciones) {
            if (m.contaminante?.nombre?.toLowerCase() === 'pm2.5') {
              promedioSector += m.valor;
              countSector++;
            }
          }
          
          promedioSector = countSector > 0 ? Math.round(promedioSector / countSector) : 0;
          
          comparativa = [
            { name: 'Mi Empresa', pm25: metricas.pm25 },
            { name: 'Promedio Sector', pm25: promedioSector },
            { name: 'Límite OMS', pm25: 45 }
          ];
        }
      }
    }
    
    res.json({
      success: true,
      empresa,
      metricas: { ...metricas, status },
      evolucion,
      comparativa
    });
    
  } catch (error) {
    console.error('[getEmpresaMetricasController] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtener reportes ciudadanos relacionados con una empresa
 * GET /api/empresas/:id/reportes
 */
export const getEmpresaReportesController = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener la empresa
    const empresa = await getEmpresaById(id);
    if (!empresa) {
      return res.status(404).json({ error: 'Empresa no encontrada' });
    }
    
    // Buscar denuncias que mencionen a la empresa
    const searchTerms = [empresa.nombre, empresa.razon_social, empresa.rfc].filter(Boolean);
    
    let query = supabase
      .from('denuncias')
      .select('*')
      .eq('estado', 'pendiente')
      .order('created_at', { ascending: false });
    
    if (searchTerms.length > 0) {
      const orConditions = searchTerms.map(term => `responsable.ilike.%${term}%`).join(',');
      query = supabase
        .from('denuncias')
        .select('*')
        .or(orConditions)
        .order('created_at', { ascending: false });
    }
    
    const { data: denuncias, error: denunciasError } = await query;
    
    if (denunciasError) throw denunciasError;
    
    const reportesFormateados = (denuncias || []).map(d => ({
      id: d.id,
      idSeguimiento: d.folio,
      folio: d.folio,
      tipo: d.tipo,
      descripcion: d.descripcion,
      ubicacion: d.direccion,
      urgencia: d.urgencia,
      estado: d.estado,
      created_at: d.created_at,
      responsable: d.responsable
    }));
    
    res.json({
      success: true,
      reportes: reportesFormateados,
      total: reportesFormateados.length
    });
    
  } catch (error) {
    console.error('[getEmpresaReportesController] Error:', error);
    res.status(500).json({ error: error.message });
  }
};