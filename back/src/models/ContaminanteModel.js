import { supabase } from '../config/database.js';

export const getAllContaminantes = async () => {
  const { data, error } = await supabase
    .from('contaminantes')
    .select('*')
    .order('nombre');
  if (error) throw error;
  return data;
};

export const getContaminanteById = async (id) => {
  const { data, error } = await supabase
    .from('contaminantes')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};