import { Router } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { getUserDashboardData } from '../services/progressService.js';
import { getAiStatus } from '../config/env.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const data = await getUserDashboardData(req.userId!);
    res.json({ ...data, aiStatus: getAiStatus() });
  } catch (err) {
    next(err);
  }
});

export default router;
