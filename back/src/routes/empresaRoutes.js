import express from 'express';
import { 
  getAllEmpresasController, 
  getEmpresaByIdController, 
  getEmpresasByZonaController,
  getEmpresaMetricasController,
  getEmpresaReportesController,
  getEmpresasPublicasController
} from '../controllers/empresaController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';

const router = express.Router();

// ==================== RUTAS PÚBLICAS (sin autenticación) ====================
// Para el selector de empresas en el formulario de denuncias
router.get('/publicas', getEmpresasPublicasController);

// ==================== RUTAS PROTEGIDAS ====================
router.get('/', authenticate, getAllEmpresasController);
router.get('/zona/:zonaId', authenticate, getEmpresasByZonaController);
router.get('/:id/metricas', authenticate, getEmpresaMetricasController);
router.get('/:id/reportes', authenticate, getEmpresaReportesController);
router.get('/:id', authenticate, getEmpresaByIdController);

export default router;