import { createUser, findUserByEmail, findUserById } from '../models/UsuarioModel.js';
import { createSession, deleteSessionByToken } from '../models/SesionModel.js';
import { hashPassword, comparePassword } from '../utils/hashUtils.js';
import { generateToken } from '../utils/tokenUtils.js';
import { supabase } from '../config/database.js';
import crypto from 'crypto';
import { enviarEmailRecuperacion, enviarEmailConfirmacionCambio } from '../services/emailService.js';
import { guardarTokenRecuperacion, verificarTokenRecuperacion, marcarTokenComoUsado } from '../models/RecuperacionModel.js';

export const register = async (req, res) => {
  try {
    const nombre = req.body.nombre || req.body.name;
    const { email, password, rol, zone } = req.body;

    const existing = await findUserByEmail(email);
    if (existing) return res.status(400).json({ error: 'El email ya está registrado' });

    const hashed = await hashPassword(password);
    const user = await createUser(nombre, email, hashed, rol || 'ciudadano');
    const token = generateToken(user.id);
    await createSession(user.id, token);

    res.status(201).json({
      message: 'Usuario creado',
      token,
      user: {
        id: user.id,
        name: user.nombre,
        email: user.email,
        role: user.rol
      }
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
      user: {
        id: user.id,
        name: user.nombre,
        email: user.email,
        role: user.rol,
        empresa_id: user.empresa_id
      }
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
        name: user.nombre,
        email: user.email,
        role: user.rol,
        empresa_id: user.empresa_id,
        activo: user.activo
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// ==================== RECUPERACIÓN DE CONTRASEÑA ====================

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'El email es requerido' });
    }

    const { data: user, error: userError } = await supabase
      .from('usuarios')
      .select('id, nombre, email')
      .eq('email', email)
      .single();

    if (userError || !user) {
      return res.json({
        success: true,
        message: 'Si el email existe, recibirás un enlace de recuperación'
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    
    // Usar BASE_URL en lugar de FRONTEND_URL
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

    console.log('[forgotPassword] Enlace de recuperación:', resetUrl);

    await guardarTokenRecuperacion(user.id, token, 1);

    const emailResult = await enviarEmailRecuperacion(email, user.nombre, token, resetUrl);

    if (!emailResult.success) {
      console.error('Error enviando email:', emailResult.error);
      return res.status(500).json({ error: 'Error al enviar el correo. Intenta más tarde.' });
    }

    res.json({
      success: true,
      message: 'Se ha enviado un enlace de recuperación a tu correo electrónico'
    });

  } catch (error) {
    console.error('[forgotPassword] Error:', error);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
};

export const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ error: 'Token requerido' });
    }

    const tokenData = await verificarTokenRecuperacion(token);

    if (!tokenData) {
      return res.status(400).json({ error: 'Token inválido o expirado' });
    }

    res.json({
      success: true,
      message: 'Token válido',
      usuario_id: tokenData.usuario_id
    });

  } catch (error) {
    console.error('[verifyResetToken] Error:', error);
    res.status(500).json({ error: 'Error al verificar el token' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token y contraseña son requeridos' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Las contraseñas no coinciden' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const tokenData = await verificarTokenRecuperacion(token);

    if (!tokenData) {
      return res.status(400).json({ error: 'Token inválido o expirado' });
    }

    const hashedPassword = await hashPassword(password);

    const { error: updateError } = await supabase
      .from('usuarios')
      .update({ password: hashedPassword })
      .eq('id', tokenData.usuario_id);

    if (updateError) {
      console.error('Error actualizando contraseña:', updateError);
      return res.status(500).json({ error: 'Error al actualizar la contraseña' });
    }

    await marcarTokenComoUsado(token);

    const { data: user } = await supabase
      .from('usuarios')
      .select('nombre, email')
      .eq('id', tokenData.usuario_id)
      .single();

    if (user) {
      await enviarEmailConfirmacionCambio(user.email, user.nombre);
    }

    res.json({
      success: true,
      message: 'Contraseña actualizada correctamente'
    });

  } catch (error) {
    console.error('[resetPassword] Error:', error);
    res.status(500).json({ error: 'Error al restablecer la contraseña' });
  }
};