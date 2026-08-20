import { supabase } from '../config/database.js';

// ==================== OBTENER ====================

export const getAllEmpresas = async (filtros = {}) => {
  let query = supabase
    .from('empresas')
    .select(`
      *,
      zona:zonas(id, nombre),
      sensores:sensores(id, codigo, activo)
    `);
  
  if (filtros.search) {
    query = query.or(`nombre.ilike.%${filtros.search}%,razon_social.ilike.%${filtros.search}%,rfc.ilike.%${filtros.search}%`);
  }
  if (filtros.giro) {
    query = query.eq('giro', filtros.giro);
  }
  if (filtros.estatus) {
    query = query.eq('estatus', filtros.estatus);
  }
  if (filtros.zona_id) {
    query = query.eq('zona_id', filtros.zona_id);
  }
  if (filtros.rfc) {
    query = query.eq('rfc', filtros.rfc);
  }
  
  const { data, error } = await query.order('nombre');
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

// ==================== CREAR ====================

export const createEmpresa = async (empresaData) => {
  const { 
    nombre, 
    razon_social, 
    rfc, 
    direccion, 
    zona_id, 
    telefono, 
    email, 
    estatus = 'activa', 
    ubicacion,
    giro
  } = empresaData;
  
  const { data, error } = await supabase
    .from('empresas')
    .insert([{ 
      nombre, 
      razon_social, 
      rfc, 
      direccion, 
      zona_id, 
      telefono, 
      email, 
      estatus, 
      ubicacion,
      giro,
      created_at: new Date().toISOString()
    }])
    .select();
  
  if (error) throw error;
  return data[0];
};

// ==================== ACTUALIZAR ====================

export const updateEmpresa = async (id, updates) => {
  const { id: _, created_at, ...updatableFields } = updates;
  
  const { data, error } = await supabase
    .from('empresas')
    .update(updatableFields)
    .eq('id', id)
    .select();
  
  if (error) throw error;
  return data[0];
};

// ==================== ELIMINAR ====================

export const deleteEmpresa = async (id, hardDelete = false) => {
  if (hardDelete) {
    const { error } = await supabase
      .from('empresas')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { id, eliminada: true };
  } else {
    const { data, error } = await supabase
      .from('empresas')
      .update({ estatus: 'suspendida' })
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  }
};

// ==================== REACTIVAR ====================

export const reactivarEmpresa = async (id) => {
  const { data, error } = await supabase
    .from('empresas')
    .update({ estatus: 'activa' })
    .eq('id', id)
    .select();
  if (error) throw error;
  return data[0];
};

// ==================== NUEVA FUNCIÓN PARA EMPRESA DASHBOARD ====================

/**
 * Obtiene la empresa asociada a un usuario por su ID
 * @param {string} usuarioId - ID del usuario
 * @returns {Promise<Object|null>} - Datos de la empresa o null
 */
export const getEmpresaByUserId = async (usuarioId) => {
  // Primero obtener el usuario para saber su empresa_id
  const { data: usuario, error: userError } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', usuarioId)
    .single();
  
  if (userError || !usuario?.empresa_id) return null;
  
  // Luego obtener la empresa
  return getEmpresaById(usuario.empresa_id);
};