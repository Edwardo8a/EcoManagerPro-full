import { Router } from 'express';

import {
  normalizarBody,
  validarCampos,
  validarHoneypot,
  validarCaptcha,
  verificarDuplicados,
} from '../middlewares/denunciaMiddleware.js';

import {
  crearDenuncia,
  obtenerDenuncia,
  listarDenuncias,
  actualizarEstado,
} from '../controllers/denunciaController.js';

const router = Router();

// POST /api/denuncias
router.post('/', normalizarBody, validarHoneypot, validarCaptcha, validarCampos, verificarDuplicados, crearDenuncia);

// GET /api/denuncias/:id
router.get('/:id', obtenerDenuncia);

// GET /api/denuncias
router.get('/', listarDenuncias);

// PATCH /api/denuncias/:id/estado
router.patch('/:id/estado', actualizarEstado);

export default router;