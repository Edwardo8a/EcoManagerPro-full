import { createUser, findUserByEmail, findUserById } from '../models/UsuarioModel.js';
import { createSession, deleteSessionByToken } from '../models/SesionModel.js';
import { hashPassword, comparePassword } from '../utils/hashUtils.js';
import { generateToken } from '../utils/tokenUtils.js';

export const register = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    const existing = await findUserByEmail(email);
    if (existing) return res.status(400).json({ error: 'El email ya está registrado' });

    const hashed = await hashPassword(password);
    const user = await createUser(nombre, email, hashed, rol || 'ciudadano');
    const token = generateToken(user.id);
    await createSession(user.id, token);

    res.status(201).json({ 
      message: 'Usuario creado', 
      token, 
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user || !user.password) return res.status(401).json({ error: 'Credenciales inválidas' });

    const valid = await comparePassword(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = generateToken(user.id);
    await createSession(user.id, token);

    res.json({ 
      message: 'Login exitoso', 
      token, 
      user: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) await deleteSessionByToken(token);
    res.json({ message: 'Sesión cerrada' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

export const me = async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ 
      user: { 
        id: user.id, 
        nombre: user.nombre, 
        email: user.email, 
        rol: user.rol,
        empresa_id: user.empresa_id,
        activo: user.activo
      } 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' });
  }
};