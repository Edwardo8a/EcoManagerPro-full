import { supabase } from '../config/database.js';  // 👈 IMPORTANTE: Agregar esta línea
import { getAllSensores } from '../models/SensorModel.js';
import { getUltimasMediciones } from '../models/MedicionModel.js';
import { getAllEmpresas } from '../models/EmpresaModel.js';
import { getAllZonas } from '../models/ZonaModel.js';

// Función auxiliar para obtener último valor por contaminante
async function getUltimoValorContaminante(sensorId, contaminanteNombre) {
  try {
    // Primero obtener el ID del contaminante
    const { data: contaminanteData, error: contaminanteError } = await supabase
      .from('contaminantes')
      .select('id')
      .eq('nombre', contaminanteNombre)
      .single();
    
    if (contaminanteError || !contaminanteData) {
      return null;
    }
    
    // Obtener la última medición
    const { data, error } = await supabase
      .from('mediciones')
      .select('valor, fecha')
      .eq('sensor_id', sensorId)
      .eq('contaminante_id', contaminanteData.id)
      .order('fecha', { ascending: false })
      .limit(1);
    
    if (error || !data || data.length === 0) return null;
    return data[0].valor;
  } catch (error) {
    console.error(`[getUltimoValorContaminante] Error para sensor ${sensorId}, contaminante ${contaminanteNombre}:`, error.message);
    return null;
  }
}

// Función para calcular status basado en PM2.5
function calcularStatus(pm25) {
  if (pm25 === null) return 'BUENO';
  if (pm25 > 150) return 'CRITICO';
  if (pm25 > 90) return 'ALTO';
  if (pm25 > 45) return 'MODERADO';
  return 'BUENO';
}

export const getDashboardData = async (req, res) => {
  try {
    console.log('[dashboard] Obteniendo datos para el mapa...');
    
    const [sensores, mediciones, empresas, zonas] = await Promise.all([
      getAllSensores(),
      getUltimasMediciones(500),
      getAllEmpresas(),
      getAllZonas(),
    ]);

    console.log(`[dashboard] Sensores: ${sensores.length}, Empresas: ${empresas.length}, Zonas: ${zonas.length}`);

    // Procesar marcadores para el frontend
    const markers = await Promise.all(sensores.map(async (sensor) => {
      // Obtener últimos valores de contaminantes
      const pm25 = await getUltimoValorContaminante(sensor.id, 'PM2.5');
      const pm10 = await getUltimoValorContaminante(sensor.id, 'PM10');
      const o3 = await getUltimoValorContaminante(sensor.id, 'O₃');
      
      const status = calcularStatus(pm25);
      
      // Extraer coordenadas de ubicación (PostGIS point)
      let lat = 20.3880, lng = -99.9574; // Coordenadas por defecto (centro de SJR)
      if (sensor.ubicacion && sensor.ubicacion.coordinates) {
        lng = sensor.ubicacion.coordinates[0];
        lat = sensor.ubicacion.coordinates[1];
      }
      
      return {
        id: sensor.id,
        type: sensor.empresa_id ? 'empresa' : 'sensor',
        status: status,
        name: sensor.nombre || `Sensor ${sensor.codigo}`,
        position: [lat, lng],
        pm25: pm25 || 0,
        pm10: pm10 || 0,
        o3: o3 || 0,
        empresa: sensor.empresa || null,
        zona: sensor.zona || null,
        codigo: sensor.codigo,
        ultimaMedicion: mediciones.find(m => m.sensor_id === sensor.id) || null
      };
    }));

    // Calcular estadísticas
    const stats = {
      total: markers.length,
      bueno: markers.filter(m => m.status === 'BUENO').length,
      moderado: markers.filter(m => m.status === 'MODERADO').length,
      alto: markers.filter(m => m.status === 'ALTO').length,
      critico: markers.filter(m => m.status === 'CRITICO').length,
    };

    // Formatear zonas para el frontend
    const zonasFormateadas = zonas.map(z => ({
      id: z.id,
      nombre: z.nombre,
      descripcion: z.descripcion
    }));

    console.log(`[dashboard] Stats: Total=${stats.total}, Bueno=${stats.bueno}, Moderado=${stats.moderado}, Alto=${stats.alto}, Critico=${stats.critico}`);

    res.json({
      markers,
      stats,
      zonas: zonasFormateadas,
    });
  } catch (error) {
    console.error('[getDashboardData] Error:', error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
};

export const getSensorHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { desde, hasta, limit = 30 } = req.query;
    
    let query = supabase
      .from('mediciones')
      .select(`
        id,
        valor,
        fecha,
        contaminante:contaminantes(id, nombre, unidad, limite_permitido)
      `)
      .eq('sensor_id', id)
      .order('fecha', { ascending: false })
      .limit(parseInt(limit));
    
    if (desde) query = query.gte('fecha', desde);
    if (hasta) query = query.lte('fecha', hasta);
    
    const { data, error } = await query;
    if (error) throw error;
    
    // Agrupar por contaminante
    const porContaminante = {};
    for (const m of data) {
      const nombre = m.contaminante?.nombre;
      if (!nombre) continue;
      
      if (!porContaminante[nombre]) {
        porContaminante[nombre] = {
          contaminante: m.contaminante,
          mediciones: []
        };
      }
      porContaminante[nombre].mediciones.push({
        fecha: m.fecha,
        valor: m.valor
      });
    }
    
    res.json(Object.values(porContaminante));
  } catch (error) {
    console.error('[getSensorHistory] Error:', error);
    res.status(500).json({ error: error.message });
  }
};