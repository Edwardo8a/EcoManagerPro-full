import { supabase } from '../config/database.js';

export const getAllEmpresas = async () => {
  const { data, error } = await supabase
    .from('empresas')
    .select(`
      *,
      zona:zonas(id, nombre),
      sensores:sensores(id, codigo, activo)
    `)
    .order('nombre');
  if (error) throw error;
  return data;
};

export const getEmpresaById = async (id) => {
  const { data, error } = await supabase
    .from('empresas')
    .select(`
      *,
      zona:zonas(id, nombre),
      sensores:sensores(id, codigo, activo, ubicacion)
    `)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

export const getEmpresasByZona = async (zonaId) => {
  const { data, error } = await supabase
    .from('empresas')
    .select('*')
    .eq('zona_id', zonaId);
  if (error) throw error;
  return data;
};