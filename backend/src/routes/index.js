import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import adviceRoutes from './adviceRoutes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/advice', adviceRoutes);

export default router;
