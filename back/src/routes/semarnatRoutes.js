// =====================================================
// semarnatRoutes.js - RUTAS CÉDULA DE OPERACIÓN ANUAL (SEMARNAT / COA)
// =====================================================
import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import {
  crearReporteSemarnat,
  obtenerMisReportesSemarnat,
  obtenerReportesAdminSemarnat,
  revisarReporteAdminSemarnat
} from '../controllers/semarnatController.js';

const router = express.Router();

// Empresa: Crear Cédula SEMARNAT
router.post('/reportes', authenticate, authorize(['empresa', 'gobierno']), crearReporteSemarnat);

// Empresa: Consultar sus Cédulas
router.get('/mis-reportes', authenticate, obtenerMisReportesSemarnat);

// Gobierno / Admin: Consultar Cédulas de TODAS las empresas
router.get('/admin/reportes', authenticate, authorize(['gobierno']), obtenerReportesAdminSemarnat);

// Gobierno / Admin: Aprobar o Rechazar Cédula con Notas Oficiales
router.put('/admin/reportes/:id/revisar', authenticate, authorize(['gobierno']), revisarReporteAdminSemarnat);

export default router;
