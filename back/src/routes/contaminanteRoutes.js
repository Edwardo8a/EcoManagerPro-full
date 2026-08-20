import express from 'express';
import { 
  getAllContaminantesController, 
  getContaminanteByIdController 
} from '../controllers/contaminanteController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, getAllContaminantesController);
router.get('/:id', authenticate, getContaminanteByIdController);

export default router;