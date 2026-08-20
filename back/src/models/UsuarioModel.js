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

export const getAllUsers = async (filtros = {}) => {
  let query = supabase.from('usuarios').select('id, nombre, email, rol, empresa_id, activo, created_at');
  if (filtros.rol) query = query.eq('rol', filtros.rol);
  if (filtros.activo !== undefined) query = query.eq('activo', filtros.activo);
  if (filtros.empresa_id) query = query.eq('empresa_id', filtros.empresa_id);
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const updateUser = async (id, updates) => {
  const { data, error } = await supabase.from('usuarios').update(updates).eq('id', id).select();
  if (error) throw error;
  return data[0];
};

export const deleteUser = async (id) => {
  const { data, error } = await supabase.from('usuarios').update({ activo: false }).eq('id', id).select();
  if (error) throw error;
  return data[0];
};

export const activateUser = async (id) => {
  const { data, error } = await supabase.from('usuarios').update({ activo: true }).eq('id', id).select();
  if (error) throw error;
  return data[0];
};