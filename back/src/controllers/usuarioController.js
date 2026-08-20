import { getAllUsers, findUserById, updateUser, deleteUser, activateUser } from '../models/UsuarioModel.js';
import { hashPassword } from '../utils/hashUtils.js';

export const listarUsuarios = async (req, res) => {
  try {
    const { rol, activo, empresa_id } = req.query;
    const usuarios = await getAllUsers({ rol, activo, empresa_id });
    res.json({ success: true, usuarios, total: usuarios.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const obtenerUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await findUserById(id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    delete usuario.password;
    res.json({ success: true, usuario });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, rol, empresa_id, activo, password } = req.body;

    // Validar rol si se envía
    if (rol && !['ciudadano', 'empresa', 'gobierno'].includes(rol)) {
      return res.status(400).json({ error: 'Rol no válido. Valores permitidos: ciudadano, empresa, gobierno' });
    }

    const usuarioExistente = await findUserById(id);
    if (!usuarioExistente) return res.status(404).json({ error: 'Usuario no encontrado' });

    const updates = {};
    if (nombre) updates.nombre = nombre;
    if (email) updates.email = email;
    if (rol) updates.rol = rol;
    if (empresa_id !== undefined) updates.empresa_id = empresa_id;
    if (activo !== undefined) updates.activo = activo;
    if (password) updates.password = await hashPassword(password);

    const usuarioActualizado = await updateUser(id, updates);
    delete usuarioActualizado.password;

    res.json({ success: true, message: 'Usuario actualizado correctamente', usuario: usuarioActualizado });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const desactivarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await deleteUser(id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true, message: 'Usuario desactivado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

export const activarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await activateUser(id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ success: true, message: 'Usuario activado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};