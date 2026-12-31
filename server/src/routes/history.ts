import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const type = String(req.query.type || '').trim();
    const limit = Math.min(200, Math.max(10, Number(req.query.limit || 80)));

    const filter: Record<string, unknown> = { userId: oid };
    if (type) filter.type = type;

    const logs = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
