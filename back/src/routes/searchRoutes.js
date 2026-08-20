import express from 'express';
import searchRouter from '../controllers/searchController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

// Rate limiting específico para búsqueda
const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30,
  message: {
    status: 'error',
    error: 'RATE_LIMIT',
    message: 'Demasiadas peticiones de búsqueda. Intenta de nuevo en 1 minuto.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Aplicar autenticación y rate limit a todas las rutas excepto /health
router.use((req, res, next) => {
  if (req.path === '/health') return next();
  authenticate(req, res, next);
});
router.use((req, res, next) => {
  if (req.path === '/health') return next();
  searchLimiter(req, res, next);
});

// Montar el router del controlador (ya tiene /, /search, /categories, /zones, /health)
router.use('/', searchRouter);

export default router;