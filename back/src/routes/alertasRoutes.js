import express from 'express';
import { verificarAlertas, recibirAlerta, testAlerta } from '../controllers/alertasController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.post('/webhook', recibirAlerta);
router.use(authenticate);
router.get('/verificar', authorize(['admin', 'gobierno']), verificarAlertas);
router.post('/test', authorize(['admin']), testAlerta);

export default router;