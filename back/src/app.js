import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import config from './config/config.js';

const app = express();

// Seguridad: helmet configura cabeceras HTTP seguras
app.use(helmet());

// ==================== CONFIGURACIÓN CORS (PERMISIVA PARA TRYCLOUDFLARE Y LOCAL) ====================
const allowedOrigins = config.corsOrigins || [];

const corsOptions = {
  origin: function (origin, callback) {
    // Si no hay origin (ej. llamadas cURL, servidores), permitir
    if (!origin) return callback(null, true);
    
    // Permitir dinámicamente cualquier túnel de Cloudflare, localhost o IP local
    if (
      origin.endsWith('.trycloudflare.com') || 
      origin.includes('localhost') || 
      origin.includes('127.0.0.1')
    ) {
      return callback(null, true);
    }
    
    if (config.env !== 'production' || allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    console.warn(`CORS bloqueado: ${origin}`);
    callback(new Error('No permitido por CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin'
  ],
  exposedHeaders: ['Authorization'],
  maxAge: 86400,
};

// Aplicar CORS
app.use(cors(corsOptions));

// Manejar explícitamente las solicitudes OPTIONS (preflight)
app.options('*', cors(corsOptions));

// ==================== MIDDLEWARES ====================

// Logging de peticiones
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Parsear JSON
app.use(express.json());

// Parsear URL encoded
app.use(express.urlencoded({ extended: true }));

// ==================== RUTAS ====================
app.use('/api', routes);

// ==================== MANEJO DE ERRORES ====================

// Ruta 404
app.use((req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `La ruta ${req.method} ${req.url} no existe`
  });
});

// Manejador de errores global
app.use((err, req, res, next) => {
  console.error('❌ Error global:', err.stack);
  
  if (err.message === 'No permitido por CORS') {
    return res.status(403).json({
      error: 'CORS_ERROR',
      message: 'Origen no permitido'
    });
  }
  
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'Formato JSON inválido'
    });
  }
  
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'development' 
      ? err.message 
      : 'Error interno del servidor'
  });
});

export default app;