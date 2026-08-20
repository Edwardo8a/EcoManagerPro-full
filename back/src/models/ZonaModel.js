import { supabase } from '../config/database.js';

export const getAllZonas = async () => {
  const { data, error } = await supabase
    .from('zonas')
    .select('*')
    .order('nombre');
  if (error) throw error;
  return data;
};

export const getZonaById = async (id) => {
  const { data, error } = await supabase
    .from('zonas')
    .select(`
      *,
      empresas:empresas(id, nombre),
      sensores:sensores(id, codigo)
    `)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};