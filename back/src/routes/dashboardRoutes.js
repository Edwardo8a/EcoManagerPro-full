import express from 'express';
import { getDashboardData, getSensorHistory } from '../controllers/dashboardController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getDashboardData);
router.get('/sensor/:id/history', authenticate, getSensorHistory);

export default router;