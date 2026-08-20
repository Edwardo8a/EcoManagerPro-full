import express from 'express';
import { procesarMensaje, obtenerComandos, obtenerLimites } from '../controllers/chatbotController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

const chatbotLimiter = rateLimit({ windowMs: 60 * 1000, max: 20, message: { success: false, error: 'RATE_LIMIT', message: 'Demasiadas consultas. Espera un momento e intenta de nuevo.' } });

router.get('/commands', obtenerComandos);
router.get('/limits', obtenerLimites);
router.use(authenticate);
router.post('/message', chatbotLimiter, procesarMensaje);

export default router;