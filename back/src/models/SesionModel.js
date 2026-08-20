import { supabase } from '../config/database.js';

export const createSession = async (usuarioId, token) => {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días
  const { error } = await supabase
    .from('sesiones')
    .insert([{ usuario_id: usuarioId, token, expires_at: expiresAt }]);
  if (error) throw error;
};

export const findSessionByToken = async (token) => {
  const { data, error } = await supabase
    .from('sesiones')
    .select('*')
    .eq('token', token)
    .maybeSingle();
  return error ? null : data;
};

export const deleteSessionByToken = async (token) => {
  const { error } = await supabase
    .from('sesiones')
    .delete()
    .eq('token', token);
  if (error) throw error;
};