import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import {
  getAllEmpresasAdmin,
  getEmpresaAdmin,
  createEmpresaAdmin,
  updateEmpresaAdmin,
  deleteEmpresaAdmin,
  getAllUsuariosAdmin,
  createUsuarioAdmin,
  updateUsuarioAdmin,
  deleteUsuarioAdmin
} from '../controllers/adminController.js';

const router = express.Router();

// Todas las rutas requieren autenticación y rol gobierno/admin
router.use(authenticate);
router.use(authorize(['gobierno', 'admin']));

// ==================== EMPRESAS ====================
router.get('/empresas', getAllEmpresasAdmin);
router.get('/empresas/:id', getEmpresaAdmin);
router.post('/empresas', createEmpresaAdmin);
router.put('/empresas/:id', updateEmpresaAdmin);
router.delete('/empresas/:id', deleteEmpresaAdmin);

// ==================== USUARIOS ====================
router.get('/usuarios', getAllUsuariosAdmin);
router.post('/usuarios', createUsuarioAdmin);
router.put('/usuarios/:id', updateUsuarioAdmin);
router.delete('/usuarios/:id', deleteUsuarioAdmin);

export default router;