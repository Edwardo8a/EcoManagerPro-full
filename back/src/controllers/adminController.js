import { 
  getAllEmpresas, 
  getEmpresaById, 
  createEmpresa, 
  updateEmpresa, 
  deleteEmpresa 
} from '../models/EmpresaModel.js';
import { getAllUsers, findUserById, updateUser, deleteUser, createUser } from '../models/UsuarioModel.js';
import { hashPassword } from '../utils/hashUtils.js';

// ==================== EMPRESAS CRUD ====================

export const getAllEmpresasAdmin = async (req, res) => {
  try {
    const { search, giro, estatus, zona_id, page = 1, limit = 20 } = req.query;
    
    // Filtrar parámetros undefined
    const filtros = {};
    if (search && search !== 'undefined') filtros.search = search;
    if (giro && giro !== 'undefined') filtros.giro = giro;
    if (estatus && estatus !== 'undefined') filtros.estatus = estatus;
    if (zona_id && zona_id !== 'undefined') filtros.zona_id = zona_id;
    
    const empresas = await getAllEmpresas(filtros);
    
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = empresas.slice(start, start + parseInt(limit));
    
    res.json({
      success: true,
      empresas: paginated,
      total: empresas.length,
      page: parseInt(page),
      totalPages: Math.ceil(empresas.length / parseInt(limit))
    });
  } catch (error) {
    console.error('[getAllEmpresasAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getEmpresaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const empresa = await getEmpresaById(id);
    if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
    res.json({ success: true, empresa });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createEmpresaAdmin = async (req, res) => {
  try {
    const { 
      nombre, razon_social, rfc, direccion, zona_id, 
      telefono, email, estatus = 'activa', ubicacion, giro
    } = req.body;
    
    const empresasExistentes = await getAllEmpresas({ rfc });
    if (empresasExistentes.length > 0) {
      return res.status(400).json({ error: 'Ya existe una empresa con ese RFC' });
    }
    
    const nuevaEmpresa = await createEmpresa({
      nombre, razon_social, rfc, direccion, zona_id, telefono, email, estatus, ubicacion, giro
    });
    
    res.status(201).json({ success: true, empresa: nuevaEmpresa });
  } catch (error) {
    console.error('[createEmpresaAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateEmpresaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const empresaExistente = await getEmpresaById(id);
    if (!empresaExistente) return res.status(404).json({ error: 'Empresa no encontrada' });
    
    const empresaActualizada = await updateEmpresa(id, updates);
    res.json({ success: true, empresa: empresaActualizada });
  } catch (error) {
    console.error('[updateEmpresaAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteEmpresaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { hard_delete = false } = req.query;
    
    const empresaExistente = await getEmpresaById(id);
    if (!empresaExistente) return res.status(404).json({ error: 'Empresa no encontrada' });
    
    const result = await deleteEmpresa(id, hard_delete === 'true');
    res.json({ 
      success: true, 
      message: hard_delete === 'true' ? 'Empresa eliminada permanentemente' : 'Empresa dada de baja',
      empresa: result 
    });
  } catch (error) {
    console.error('[deleteEmpresaAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

// ==================== USUARIOS CRUD ====================

export const getAllUsuariosAdmin = async (req, res) => {
  try {
    const { rol, activo, empresa_id, search, page = 1, limit = 20 } = req.query;
    
    // Filtrar parámetros undefined y convertir tipos correctamente
    const filtros = {};
    if (rol && rol !== 'undefined' && rol !== 'todos') filtros.rol = rol;
    if (activo !== undefined && activo !== 'undefined') filtros.activo = activo === 'true';
    if (empresa_id && empresa_id !== 'undefined') filtros.empresa_id = empresa_id;
    
    let usuarios = await getAllUsers(filtros);
    
    if (search && search !== 'undefined') {
      const searchLower = search.toLowerCase();
      usuarios = usuarios.filter(u => 
        u.nombre.toLowerCase().includes(searchLower) || 
        u.email.toLowerCase().includes(searchLower)
      );
    }
    
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = usuarios.slice(start, start + parseInt(limit));
    
    res.json({
      success: true,
      usuarios: paginated,
      total: usuarios.length,
      page: parseInt(page),
      totalPages: Math.ceil(usuarios.length / parseInt(limit))
    });
  } catch (error) {
    console.error('[getAllUsuariosAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const createUsuarioAdmin = async (req, res) => {
  try {
    const { nombre, email, password, rol, empresa_id, telefono } = req.body;
    
    const existing = await import('../models/UsuarioModel.js').then(m => m.findUserByEmail(email));
    if (existing) return res.status(400).json({ error: 'El email ya está registrado' });
    
    const hashedPassword = await hashPassword(password);
    const nuevoUsuario = await createUser(nombre, email, hashedPassword, rol || 'ciudadano', empresa_id);
    
    if (telefono && nuevoUsuario) {
      await import('../models/UsuarioModel.js').then(m => m.updateUser(nuevoUsuario.id, { telefono }));
      nuevoUsuario.telefono = telefono;
    }
    
    delete nuevoUsuario.password;
    res.status(201).json({ success: true, usuario: nuevoUsuario });
  } catch (error) {
    console.error('[createUsuarioAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const updateUsuarioAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, rol, empresa_id, activo, telefono, password } = req.body;
    
    const usuarioExistente = await findUserById(id);
    if (!usuarioExistente) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre;
    if (email !== undefined) updates.email = email;
    if (rol !== undefined) updates.rol = rol;
    if (empresa_id !== undefined) updates.empresa_id = empresa_id;
    if (activo !== undefined) updates.activo = activo;
    if (telefono !== undefined) updates.telefono = telefono;
    if (password) updates.password = await hashPassword(password);
    
    const usuarioActualizado = await updateUser(id, updates);
    delete usuarioActualizado.password;
    
    res.json({ success: true, usuario: usuarioActualizado });
  } catch (error) {
    console.error('[updateUsuarioAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteUsuarioAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { hard_delete = false } = req.query;
    
    const usuarioExistente = await findUserById(id);
    if (!usuarioExistente) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    if (hard_delete === 'true') {
      const { deleteUserPermanent } = await import('../models/UsuarioModel.js');
      await deleteUserPermanent(id);
      res.json({ success: true, message: 'Usuario eliminado permanentemente' });
    } else {
      const result = await deleteUser(id);
      res.json({ success: true, message: 'Usuario desactivado correctamente', usuario: result });
    }
  } catch (error) {
    console.error('[deleteUsuarioAdmin] Error:', error);
    res.status(500).json({ error: error.message });
  }
};