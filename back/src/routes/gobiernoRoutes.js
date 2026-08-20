import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import {
  getResumenMunicipal,
  getTopEmpresas,
  getEvolucionPorZona,
  getDistribucionPorZona,
  getEstadoReportes,
  getSensoresPorZona
} from '../controllers/gobiernoController.js';

const router = express.Router();

// Todas las rutas requieren autenticación y rol gobierno/admin
router.use(authenticate);
router.use(authorize(['gobierno', 'admin']));

router.get('/resumen', getResumenMunicipal);
router.get('/top-empresas', getTopEmpresas);
router.get('/evolucion-por-zona', getEvolucionPorZona);
router.get('/distribucion-por-zona', getDistribucionPorZona);
router.get('/estado-reportes', getEstadoReportes);
router.get('/sensores-por-zona', getSensoresPorZona);

export default router;