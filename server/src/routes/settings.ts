import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { StudySession } from '../models/StudySession.js';
import { Topic } from '../models/Topic.js';
import { getAiStatus } from '../config/env.js';
import { getDbStatus } from '../config/db.js';

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  targetRole: z.string().min(2).max(120).optional(),
  dailyGoalHours: z.number().min(0.5).max(16).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  notificationsEnabled: z.boolean().optional(),
});

router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const user = await User.findById(authReq.userId).select('-passwordHash').lean();
    res.json({ user, aiStatus: getAiStatus(), dbStatus: getDbStatus() });
  } catch (err) {
    next(err);
  }
});

router.patch('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const body = updateProfileSchema.parse(req.body);
    const user = await User.findByIdAndUpdate(
      authReq.userId,
      { $set: body },
      { new: true }
    )
      .select('-passwordHash')
      .lean();
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/export', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const [progress, goals, sessions, customTopics] = await Promise.all([
      UserTopicProgress.find({ userId: oid }).lean(),
      StudyGoal.find({ userId: oid }).lean(),
      StudySession.find({ userId: oid }).lean(),
      Topic.find({ ownerId: oid, isCustom: true }).lean(),
    ]);

    res.setHeader('Content-Disposition', 'attachment; filename="devtrack-ai-backup.json"');
    res.json({
      exportedAt: new Date().toISOString(),
      version: '1.0',
      progress,
      goals,
      sessions,
      customTopics,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/import', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const payload = req.body as {
      progress?: { topicId: string; subjectSlug: string; status: string; completed: boolean; mastered: boolean; notes?: string; completedSubtopics?: string[] }[];
    };
    if (!Array.isArray(payload.progress)) {
      res.status(400).json({ error: 'Invalid backup format: missing progress array' });
      return;
    }

    let imported = 0;
    for (const p of payload.progress) {
      if (!p.topicId || !mongoose.Types.ObjectId.isValid(p.topicId)) continue;
      await UserTopicProgress.findOneAndUpdate(
        { userId: oid, topicId: new mongoose.Types.ObjectId(p.topicId) },
        {
          $set: {
            subjectSlug: p.subjectSlug,
            status: p.status || 'not_started',
            completed: Boolean(p.completed),
            mastered: Boolean(p.mastered),
            notes: p.notes || '',
            completedSubtopics: Array.isArray(p.completedSubtopics) ? p.completedSubtopics : [],
          },
        },
        { upsert: true }
      );
      imported++;
    }

    res.json({ ok: true, imported });
  } catch (err) {
    next(err);
  }
});

export default router;
