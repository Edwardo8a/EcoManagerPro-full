import express from 'express';
import { getAllSensors, getSensorById, getSensorStats } from '../controllers/sensorController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getAllSensors);
router.get('/stats', authenticate, getSensorStats);
router.get('/:id', authenticate, getSensorById);

export default router;