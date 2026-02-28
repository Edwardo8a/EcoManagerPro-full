import express from 'express';
import { 
  getAllEmpresasController, 
  getEmpresaByIdController, 
  getEmpresasByZonaController 
} from '../controllers/empresaController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getAllEmpresasController);
router.get('/zona/:zonaId', authenticate, getEmpresasByZonaController);
router.get('/:id', authenticate, getEmpresaByIdController);

export default router;