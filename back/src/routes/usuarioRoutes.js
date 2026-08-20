import express from 'express';
import { listarUsuarios, obtenerUsuario, actualizarUsuario, desactivarUsuario, activarUsuario } from '../controllers/usuarioController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize, isAdminOrAuthority } from '../middlewares/roleMiddleware.js';

const router = express.Router();

router.use(authenticate);
router.get('/', isAdminOrAuthority, listarUsuarios);
router.get('/:id', isAdminOrAuthority, obtenerUsuario);
router.put('/:id', isAdminOrAuthority, actualizarUsuario);
router.delete('/:id', isAdminOrAuthority, desactivarUsuario);
router.patch('/:id/activate', isAdminOrAuthority, activarUsuario);

export default router;