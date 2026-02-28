import { supabase } from '../config/database.js';

export const createUser = async (nombre, email, hashedPassword, rol = 'ciudadano', empresa_id = null) => {
  const { data, error } = await supabase
    .from('usuarios')
    .insert([{ 
      nombre, 
      email, 
      password: hashedPassword, 
      rol,
      empresa_id,
      activo: true 
    }])
    .select();
  if (error) throw error;
  return data[0];
};

export const findUserByEmail = async (email) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('email', email)
    .maybeSingle();
  return error ? null : data;
};

export const findUserById = async (id) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  return error ? null : data;
};