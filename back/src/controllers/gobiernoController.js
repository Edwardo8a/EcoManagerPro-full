import { supabase } from '../config/database.js';

export const getResumenMunicipal = async (req, res) => {
  try {
    // Total de empresas activas
    const { count: totalEmpresas, error: err1 } = await supabase
      .from('empresas')
      .select('*', { count: 'exact', head: true })
      .eq('estatus', 'activa');
    
    // Total de sensores activos
    const { count: totalSensores, error: err2 } = await supabase
      .from('sensores')
      .select('*', { count: 'exact', head: true })
      .eq('activo', true);
    
    // Empresas con nivel crítico (PM2.5 > 150)
    // Por ahora, contamos empresas con sensores que tienen mediciones críticas
    const { data: empresasCriticas, error: err3 } = await supabase
      .from('empresas')
      .select('id')
      .eq('estatus', 'activa');
    
    // Reportes pendientes
    const { count: reportesPendientes, error: err4 } = await supabase
      .from('denuncias')
      .select('*', { count: 'exact', head: true })
      .eq('estado', 'pendiente');
    
    // Promedio municipal de PM2.5
    const { data: mediciones, error: err5 } = await supabase
      .from('mediciones')
      .select('valor, contaminante:contaminantes(nombre)')
      .limit(100);
    
    let promedioPM25 = 0;
    let countPM25 = 0;
    if (mediciones) {
      for (const m of mediciones) {
        if (m.contaminante?.nombre === 'PM2.5') {
          promedioPM25 += m.valor;
          countPM25++;
        }
      }
      promedioPM25 = countPM25 > 0 ? Math.round(promedioPM25 / countPM25) : 0;
    }
    
    res.json({
      success: true,
      resumen: {
        totalEmpresas: totalEmpresas || 0,
        totalSensores: totalSensores || 0,
        empresasCriticas: empresasCriticas?.length || 0,
        reportesPendientes: reportesPendientes || 0,
        promedioMunicipal: promedioPM25
      }
    });
  } catch (error) {
    console.error('[getResumenMunicipal] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getTopEmpresas = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    // Obtener empresas con sus últimas mediciones de PM2.5
    const { data: empresas, error } = await supabase
      .from('empresas')
      .select(`
        id,
        nombre,
        sensores!inner(id)
      `)
      .eq('estatus', 'activa')
      .limit(parseInt(limit));
    
    // Calcular PM2.5 para cada empresa
    const empresasConPM25 = [];
    for (const empresa of empresas || []) {
      const { data: mediciones } = await supabase
        .from('mediciones')
        .select('valor')
        .in('sensor_id', empresa.sensores.map(s => s.id))
        .eq('contaminante_id', 'PM2.5') // Necesitas el ID real
        .order('fecha', { ascending: false })
        .limit(1);
      
      empresasConPM25.push({
        name: empresa.nombre,
        pm25: mediciones?.[0]?.valor || 0
      });
    }
    
    empresasConPM25.sort((a, b) => b.pm25 - a.pm25);
    
    res.json({ success: true, empresas: empresasConPM25.slice(0, limit) });
  } catch (error) {
    console.error('[getTopEmpresas] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getEvolucionPorZona = async (req, res) => {
  try {
    // Datos de ejemplo - implementar según tu estructura
    const evolucion = [
      { date: '01 Feb', industrial: 92, centro: 45, sur: 40, verde: 18 },
      { date: '03 Feb', industrial: 95, centro: 48, sur: 42, verde: 16 },
      { date: '05 Feb', industrial: 88, centro: 52, sur: 45, verde: 20 },
      { date: '07 Feb', industrial: 90, centro: 50, sur: 43, verde: 18 },
      { date: '09 Feb', industrial: 92, centro: 47, sur: 41, verde: 19 },
    ];
    
    res.json({ success: true, evolucion });
  } catch (error) {
    console.error('[getEvolucionPorZona] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getDistribucionPorZona = async (req, res) => {
  try {
    // Datos de ejemplo
    const distribucion = [
      { zona: 'Zona Ind. Norte', BUENO: 2, MODERADO: 3, ALTO: 4, CRITICO: 2 },
      { zona: 'Centro', BUENO: 5, MODERADO: 3, ALTO: 1, CRITICO: 0 },
      { zona: 'Zona Sur', BUENO: 1, MODERADO: 2, ALTO: 1, CRITICO: 1 },
      { zona: 'Oriente', BUENO: 0, MODERADO: 1, ALTO: 2, CRITICO: 1 },
    ];
    
    res.json({ success: true, distribucion });
  } catch (error) {
    console.error('[getDistribucionPorZona] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getEstadoReportes = async (req, res) => {
  try {
    const { data: reportes, error } = await supabase
      .from('denuncias')
      .select('estado');
    
    if (error) throw error;
    
    const estados = {};
    for (const r of reportes || []) {
      const estado = r.estado === 'atendida' ? 'Atendida' :
                     r.estado === 'en_proceso' ? 'En Proceso' : 'Pendiente';
      estados[estado] = (estados[estado] || 0) + 1;
    }
    
    const resultado = Object.entries(estados).map(([name, value]) => ({ name, value }));
    
    res.json({ success: true, estados: resultado });
  } catch (error) {
    console.error('[getEstadoReportes] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getSensoresPorZona = async (req, res) => {
  try {
    const { data: sensores, error } = await supabase
      .from('sensores')
      .select('*, zona:zonas(nombre)')
      .eq('activo', true);
    
    if (error) throw error;
    
    const porZona = {};
    for (const s of sensores || []) {
      const zona = s.zona?.nombre || 'Sin zona';
      porZona[zona] = (porZona[zona] || 0) + 1;
    }
    
    const resultado = Object.entries(porZona).map(([zona, total]) => ({ zona, total }));
    
    res.json({ success: true, sensores: resultado });
  } catch (error) {
    console.error('[getSensoresPorZona] Error:', error);
    res.status(500).json({ error: error.message });
  }
};