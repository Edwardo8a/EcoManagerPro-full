import { supabase } from '../config/database.js';

export const getAllSensores = async () => {
  const { data, error } = await supabase
    .from('sensores')
    .select(`
      *,
      empresa:empresas(id, nombre),
      zona:zonas(id, nombre)
    `)
    .order('codigo');
  if (error) throw error;
  return data;
};

export const getSensorById = async (id) => {
  const { data, error } = await supabase
    .from('sensores')
    .select(`
      *,
      empresa:empresas(id, nombre),
      zona:zonas(id, nombre)
    `)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

export const getSensoresByZona = async (zonaId) => {
  const { data, error } = await supabase
    .from('sensores')
    .select('*')
    .eq('zona_id', zonaId);
  if (error) throw error;
  return data;
};

export const getSensoresByEmpresa = async (empresaId) => {
  const { data, error } = await supabase
    .from('sensores')
    .select('*')
    .eq('empresa_id', empresaId);
  if (error) throw error;
  return data;
};

export const updateSensorActivo = async (id, activo) => {
  const { data, error } = await supabase
    .from('sensores')
    .update({ activo })
    .eq('id', id)
    .select();
  if (error) throw error;
  return data[0];
};