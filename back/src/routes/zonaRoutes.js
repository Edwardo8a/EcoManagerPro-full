import express from 'express';
import { getAllZonasController, getZonaByIdController } from '../controllers/zonaController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getAllZonasController);
router.get('/:id', authenticate, getZonaByIdController);

export default router;