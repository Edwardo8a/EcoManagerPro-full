import express from 'express';
import { 
  getUltimasMedicionesController,
  getMedicionesBySensorController,
  getMedicionesByContaminanteController,
  crearMedicionController
} from '../controllers/medicionController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getUltimasMedicionesController);
router.get('/sensor/:sensorId', authenticate, getMedicionesBySensorController);
router.get('/contaminante/:contaminanteId', authenticate, getMedicionesByContaminanteController);
router.post('/', authenticate, crearMedicionController);

export default router;