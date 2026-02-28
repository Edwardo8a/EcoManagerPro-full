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