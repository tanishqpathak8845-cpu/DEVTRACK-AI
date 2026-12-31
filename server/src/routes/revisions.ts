import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { RevisionItem } from '../models/RevisionItem.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { completeRevisionAndScheduleNext } from '../services/revisionService.js';
import { awardXp, touchStreak, evaluateAchievements } from '../services/gamificationService.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [pending, history] = await Promise.all([
      RevisionItem.find({ userId: oid, completed: false }).sort({ dueDate: 1 }).lean(),
      RevisionItem.find({ userId: oid, completed: true }).sort({ completedAt: -1 }).limit(30).lean(),
    ]);

    const overdue = pending.filter((r) => new Date(r.dueDate) < startOfToday);
    const dueToday = pending.filter(
      (r) => new Date(r.dueDate) >= startOfToday && new Date(r.dueDate) <= endOfToday
    );
    const upcoming = pending.filter((r) => new Date(r.dueDate) > endOfToday);

    res.json({ overdue, dueToday, upcoming, history });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/complete', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = z.object({ qualityRating: z.number().min(1).max(5).default(4) }).parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const result = await completeRevisionAndScheduleNext(req.userId!, req.params.id, body.qualityRating);

    await awardXp(req.userId!, 25);
    await touchStreak(req.userId!);
    await ActivityLog.create({
      userId: oid,
      type: 'revision_completed',
      title: `Revision completed`,
      description: `Recall rating: ${body.qualityRating}/5${result.nextRevision ? ` • Next in ${result.nextRevision.intervalDays}d` : ' • Cycle finished!'}`,
      xpEarned: 25,
    });
    const newAchievements = await evaluateAchievements(req.userId!);
    res.json({ ok: true, nextRevision: result.nextRevision, newAchievements });
  } catch (err) {
    next(err);
  }
});

export default router;
