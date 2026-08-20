import { verifyToken } from '../utils/tokenUtils.js';
import { findSessionByToken } from '../models/SesionModel.js';
import { findUserById } from '../models/UsuarioModel.js';

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  // Si no hay token, continuar con userId = null
  if (!authHeader) {
    req.userId = null;
    req.user = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    req.userId = null;
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyToken(token);
    if (!decoded) {
      req.userId = null;
      req.user = null;
      return next();
    }

    const session = await findSessionByToken(token);
    if (!session || new Date(session.expires_at) < new Date()) {
      req.userId = null;
      req.user = null;
      return next();
    }

    req.userId = decoded.userId;
    const user = await findUserById(req.userId);
    if (user) {
      req.user = {
        id: user.id,
        name: user.nombre,
        email: user.email,
        role: user.rol,
        empresa_id: user.empresa_id
      };
    }
  } catch (error) {
    // Si hay error, continuar sin autenticación
    req.userId = null;
    req.user = null;
  }
  
  next();
};