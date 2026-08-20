import { findUserById } from '../models/UsuarioModel.js';

export const authorize = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const user = await findUserById(req.userId);
      if (!user) return res.status(401).json({ error: 'Usuario no encontrado' });
      if (!allowedRoles.includes(user.rol)) {
        return res.status(403).json({ error: 'No autorizado', message: `Rol ${user.rol} no tiene permisos para esta acción` });
      }
      req.user = user;
      next();
    } catch (error) {
      console.error('[authorize] Error:', error);
      res.status(500).json({ error: 'Error de autorización' });
    }
  };
};

export const isAdminOrAuthority = async (req, res, next) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) return res.status(401).json({ error: 'Usuario no encontrado' });
    // Acepta 'admin' o 'gobierno'
    if (user.rol !== 'admin' && user.rol !== 'gobierno') {
      return res.status(403).json({ error: 'Se requieren permisos de administrador o gobierno' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Error de autorización' });
  }
};