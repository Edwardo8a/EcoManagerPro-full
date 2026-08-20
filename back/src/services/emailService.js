import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Configurar transporter de nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false, // true para 465, false para otros puertos
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verificar conexión
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Error de conexión con el servidor de correo:', error);
  } else {
    console.log('✅ Servidor de correo listo para enviar mensajes');
  }
});

/**
 * Enviar correo de recuperación de contraseña
 * @param {string} to - Email del destinatario
 * @param {string} nombre - Nombre del usuario
 * @param {string} token - Token de recuperación
 * @param {string} resetUrl - URL completa para resetear contraseña
 */
export const enviarEmailRecuperacion = async (to, nombre, token, resetUrl) => {
  const mailOptions = {
    from: `"EcoManager Pro" <${process.env.EMAIL_USER}>`,
    to,
    subject: '🔐 Recuperación de contraseña - EcoManager Pro',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Recuperación de contraseña</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #009985 0%, #005357 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none; }
          .button { display: inline-block; background: #009985; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          .button:hover { background: #007a6a; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #888; }
          .token { background: #e8f4f2; padding: 10px; border-radius: 5px; font-family: monospace; font-size: 14px; text-align: center; margin: 15px 0; }
          .warning { color: #e74c3c; font-size: 12px; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🌿 EcoManager Pro</h2>
            <p>Sistema de Monitoreo Ambiental</p>
          </div>
          <div class="content">
            <h3>Hola, ${nombre} 👋</h3>
            <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>EcoManager Pro</strong>.</p>
            <p>Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña no cambiará hasta que hagas clic en el enlace.</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">🔐 Restablecer contraseña</a>
            </div>
            
            <p>O copia y pega este enlace en tu navegador:</p>
            <div class="token">
              ${resetUrl}
            </div>
            
            <p><strong>Tu código de verificación:</strong> <code>${token}</code></p>
            
            <p>Este enlace expirará en <strong>1 hora</strong> por razones de seguridad.</p>
            
            <div class="warning">
              ⚠️ Si no solicitaste este cambio, por favor ignora este mensaje. 
              Alguien podría haber ingresado tu correo por error.
            </div>
          </div>
          <div class="footer">
            <p>© 2026 EcoManager Pro - Monitoreo Ambiental Inteligente</p>
            <p>San Juan del Río, Querétaro</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Hola ${nombre},

      Recibimos una solicitud para restablecer la contraseña de tu cuenta en EcoManager Pro.

      Para restablecer tu contraseña, haz clic en el siguiente enlace:
      ${resetUrl}

      Tu código de verificación es: ${token}

      Este enlace expirará en 1 hora.

      Si no solicitaste este cambio, ignora este mensaje.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email enviado a ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error enviando email:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Enviar correo de confirmación de cambio de contraseña
 * @param {string} to - Email del destinatario
 * @param {string} nombre - Nombre del usuario
 */
export const enviarEmailConfirmacionCambio = async (to, nombre) => {
  const mailOptions = {
    from: `"EcoManager Pro" <${process.env.EMAIL_USER}>`,
    to,
    subject: '✅ Contraseña actualizada - EcoManager Pro',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Contraseña actualizada</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #009985 0%, #005357 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0; border-top: none; }
          .success { color: #009985; text-align: center; font-size: 48px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #888; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🌿 EcoManager Pro</h2>
          </div>
          <div class="content">
            <div class="success">✅</div>
            <h3 style="text-align: center;">¡Contraseña actualizada!</h3>
            <p>Hola, ${nombre}</p>
            <p>Tu contraseña ha sido cambiada exitosamente.</p>
            <p>Si no realizaste este cambio, por favor contacta a soporte inmediatamente.</p>
            <p>Puedes iniciar sesión ahora con tu nueva contraseña.</p>
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.FRONTEND_URL}/login" style="background: #009985; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Iniciar sesión</a>
            </div>
          </div>
          <div class="footer">
            <p>© 2026 EcoManager Pro</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Hola ${nombre},
      
      Tu contraseña ha sido cambiada exitosamente.
      
      Si no realizaste este cambio, contacta a soporte.
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 Email de confirmación enviado a ${to}`);
    return { success: true };
  } catch (error) {
    console.error('❌ Error enviando email de confirmación:', error);
    return { success: false, error: error.message };
  }
};