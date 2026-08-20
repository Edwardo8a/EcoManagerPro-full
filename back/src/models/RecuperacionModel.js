import { supabase } from '../config/database.js';

/**
 * Guardar token de recuperación
 * @param {string} userId - ID del usuario
 * @param {string} token - Token único
 * @param {number} expiresInHours - Horas hasta expiración
 */
export const guardarTokenRecuperacion = async (userId, token, expiresInHours = 1) => {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + expiresInHours);

  // Crear tabla temporal si no existe (o usar una tabla dedicada)
  // Por ahora, usamos una tabla 'recuperacion' en Supabase
  const { data, error } = await supabase
    .from('recuperacion')
    .upsert({
      usuario_id: userId,
      token: token,
      expires_at: expiresAt.toISOString(),
      used: false,
      created_at: new Date().toISOString()
    })
    .select();

  if (error) {
    console.error('Error guardando token:', error);
    throw error;
  }

  return data?.[0];
};

/**
 * Verificar token de recuperación
 * @param {string} token - Token a verificar
 */
export const verificarTokenRecuperacion = async (token) => {
  const { data, error } = await supabase
    .from('recuperacion')
    .select('*')
    .eq('token', token)
    .eq('used', false)
    .single();

  if (error || !data) {
    return null;
  }

  // Verificar si expiró
  if (new Date(data.expires_at) < new Date()) {
    return null;
  }

  return data;
};

/**
 * Marcar token como usado
 * @param {string} token - Token a marcar
 */
export const marcarTokenComoUsado = async (token) => {
  const { error } = await supabase
    .from('recuperacion')
    .update({ used: true, used_at: new Date().toISOString() })
    .eq('token', token);

  if (error) {
    console.error('Error marcando token como usado:', error);
    throw error;
  }
};

/**
 * Eliminar tokens expirados
 */
export const limpiarTokensExpirados = async () => {
  const { error } = await supabase
    .from('recuperacion')
    .delete()
    .lt('expires_at', new Date().toISOString());

  if (error) {
    console.error('Error limpiando tokens expirados:', error);
  }
};