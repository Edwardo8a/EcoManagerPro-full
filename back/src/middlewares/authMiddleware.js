import { verifyToken } from '../utils/tokenUtils.js';
import { findSessionByToken, deleteSessionByToken } from '../models/SesionModel.js';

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
  next();
};