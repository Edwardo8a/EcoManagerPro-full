import { verifyToken } from '../utils/tokenUtils.js';
import { findSessionByToken, deleteSessionByToken } from '../models/SesionModel.js';
import { findUserById } from '../models/UsuarioModel.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token no proporcionado' });

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Token inválido' });

  const session = await findSessionByToken(token);
  if (!session) return res.status(401).json({ error: 'Sesión no encontrada' });

  if (new Date(session.expires_at) < new Date()) {
    await deleteSessionByToken(token);
    return res.status(401).json({ error: 'Sesión expirada' });
  }

  req.userId = decoded.userId;
  const user = await findUserById(req.userId);
  
  if (user) {
    // Normalizar campos para coincidir con frontend
    req.user = {
      id: user.id,
      name: user.nombre,
      nombre: user.nombre,
      email: user.email,
      role: user.rol,
      empresa_id: user.empresa_id || null,  // 👈 IMPORTANTE: Para empresas
      zone: user.zona || null,               // 👈 Para ciudadanos
      activo: user.activo,
      created_at: user.created_at
    };
  }
  
  next();
};