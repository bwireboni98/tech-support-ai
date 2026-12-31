import { Router } from 'express';
import { askAdvice, getAdviceHistory } from '../controllers/adviceController.js';
import { adviceRateLimiter } from '../middleware/rateLimit.js';
import { validateAskRequest, validateHistoryParams } from '../middleware/validateAdvice.js';

const router = Router();

router.use(adviceRateLimiter);
router.post('/ask', validateAskRequest, askAdvice);
router.get('/history/:uuid', validateHistoryParams, getAdviceHistory);

export default router;
