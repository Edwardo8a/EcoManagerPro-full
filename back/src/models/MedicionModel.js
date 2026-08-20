import { supabase } from '../config/database.js';

export const getUltimasMediciones = async (limite = 100) => {
  const { data, error } = await supabase
    .from('mediciones')
    .select(`
      *,
      sensor:sensores(codigo, empresa_id),
      contaminante:contaminantes(nombre, unidad, limite_permitido)
    `)
    .order('fecha', { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data;
};

export const getMedicionesBySensor = async (sensorId, desde, hasta) => {
  let query = supabase
    .from('mediciones')
    .select(`
      *,
      contaminante:contaminantes(nombre, unidad)
    `)
    .eq('sensor_id', sensorId)
    .order('fecha', { ascending: false });

  if (desde) query = query.gte('fecha', desde);
  if (hasta) query = query.lte('fecha', hasta);

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getMedicionesByContaminante = async (contaminanteId, limite = 50) => {
  const { data, error } = await supabase
    .from('mediciones')
    .select(`
      *,
      sensor:sensores(codigo, ubicacion)
    `)
    .eq('contaminante_id', contaminanteId)
    .order('fecha', { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data;
};

export const crearMedicion = async (medicion) => {
  const { data, error } = await supabase
    .from('mediciones')
    .insert([medicion])
    .select();
  if (error) throw error;
  return data[0];
};

// ==================== NUEVAS FUNCIONES PARA EMPRESA DASHBOARD ====================

/**
 * Obtiene las últimas mediciones para múltiples sensores
 * @param {Array} sensorIds - Array de IDs de sensores
 * @returns {Promise<Array>} - Últimas mediciones por sensor y contaminante
 */
export const getUltimasMedicionesBySensores = async (sensorIds) => {
  if (!sensorIds || sensorIds.length === 0) return [];
  
  const { data, error } = await supabase
    .from('mediciones')
    .select(`
      *,
      contaminante:contaminantes(id, nombre, unidad, limite_permitido),
      sensor_id
    `)
    .in('sensor_id', sensorIds)
    .order('fecha', { ascending: false });
  
  if (error) throw error;
  
  // Agrupar por sensor y contaminante, tomar la más reciente
  const ultimasPorSensor = {};
  for (const medicion of data) {
    const key = `${medicion.sensor_id}_${medicion.contaminante_id}`;
    if (!ultimasPorSensor[key]) {
      ultimasPorSensor[key] = medicion;
    }
  }
  
  return Object.values(ultimasPorSensor);
};

/**
 * Obtiene el histórico de mediciones para múltiples sensores
 * @param {Array} sensorIds - Array de IDs de sensores
 * @param {number} dias - Días hacia atrás (default: 30)
 * @returns {Promise<Array>} - Mediciones históricas ordenadas por fecha
 */
export const getMedicionesHistoricasBySensores = async (sensorIds, dias = 30) => {
  if (!sensorIds || sensorIds.length === 0) return [];
  
  const fechaLimite = new Date();
  fechaLimite.setDate(fechaLimite.getDate() - dias);
  
  const { data, error } = await supabase
    .from('mediciones')
    .select(`
      *,
      contaminante:contaminantes(id, nombre, unidad, limite_permitido),
      sensor_id
    `)
    .in('sensor_id', sensorIds)
    .gte('fecha', fechaLimite.toISOString())
    .order('fecha', { ascending: true });
  
  if (error) throw error;
  return data;
};