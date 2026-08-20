import express from 'express';
import authRoutes from './authRoutes.js';
import searchRoutes from './searchRoutes.js';
import sensorRoutes from './sensorRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import empresaRoutes from './empresaRoutes.js';
import zonaRoutes from './zonaRoutes.js';
import medicionRoutes from './medicionRoutes.js';
import contaminanteRoutes from './contaminanteRoutes.js';
import denunciaRoutes from './denunciaRoutes.js';
import usuarioRoutes from './usuarioRoutes.js';
import chatbotRoutes from './chatbotRoutes.js';
import alertasRoutes from './alertasRoutes.js';
import adminRoutes from './adminRoutes.js';
import gobiernoRoutes from './gobiernoRoutes.js';
import semarnatRoutes from './semarnatRoutes.js';
import { healthCheck } from '../controllers/denunciaController.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/search', searchRoutes);
router.use('/sensors', sensorRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/empresas', empresaRoutes);
router.use('/zonas', zonaRoutes);
router.use('/mediciones', medicionRoutes);
router.use('/contaminantes', contaminanteRoutes);
router.use('/denuncias', denunciaRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/alertas', alertasRoutes);
router.use('/admin', adminRoutes); 
router.use('/gobierno', gobiernoRoutes);
router.use('/semarnat', semarnatRoutes);
router.get('/health', healthCheck);

export default router;