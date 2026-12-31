import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { StudySession } from '../models/StudySession.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { awardXp, touchStreak } from '../services/gamificationService.js';
import { getUserDashboardData } from '../services/progressService.js';

const router = Router();

const createGoalSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  subjectSlug: z.string().default(''),
  topicId: z.string().nullable().optional(),
  title: z.string().min(2).max(180),
  estimatedMinutes: z.number().min(5).max(600).default(45),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
});

const updateGoalSchema = z.object({
  title: z.string().min(2).max(180).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  estimatedMinutes: z.number().min(5).max(600).optional(),
  actualMinutes: z.number().min(0).max(600).optional(),
  completed: z.boolean().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

const sessionSchema = z.object({
  subjectSlug: z.string().default(''),
  topicId: z.string().nullable().optional(),
  durationMinutes: z.number().min(1).max(600),
  mode: z.enum(['focus', 'pomodoro', 'quiz', 'revision']).default('focus'),
  notes: z.string().max(500).default(''),
});

router.get('/goals', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const date = String(req.query.date || new Date().toISOString().slice(0, 10));
    const goals = await StudyGoal.find({ userId: oid, date }).sort({ priority: -1, createdAt: 1 }).lean();
    const pendingOlder = await StudyGoal.find({
      userId: oid,
      date: { $lt: date },
      completed: false,
    })
      .sort({ date: -1 })
      .limit(10)
      .lean();
    res.json({ goals, pendingOlder, date });
  } catch (err) {
    next(err);
  }
});

router.post('/goals', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = createGoalSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const goal = await StudyGoal.create({
      userId: oid,
      date: body.date || new Date().toISOString().slice(0, 10),
      subjectSlug: body.subjectSlug,
      topicId: body.topicId ? new mongoose.Types.ObjectId(body.topicId) : null,
      title: body.title,
      estimatedMinutes: body.estimatedMinutes,
      priority: body.priority,
    });
    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
});

router.patch('/goals/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = updateGoalSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const goal = await StudyGoal.findOne({ _id: req.params.id, userId: oid });
    if (!goal) {
      res.status(404).json({ error: 'Goal not found' });
      return;
    }

    const wasCompleted = goal.completed;
    Object.assign(goal, body);
    if (body.completed !== undefined) {
      goal.completedAt = body.completed ? new Date() : null;
    }
    await goal.save();

    if (goal.completed && !wasCompleted) {
      await awardXp(req.userId!, 20);
      await touchStreak(req.userId!);
      await ActivityLog.create({
        userId: oid,
        type: 'goal_completed',
        title: `Goal completed: ${goal.title}`,
        description: `${goal.actualMinutes || goal.estimatedMinutes} min planned`,
        subjectSlug: goal.subjectSlug,
        topicId: goal.topicId,
        xpEarned: 20,
      });
    }

    res.json({ goal });
  } catch (err) {
    next(err);
  }
});

router.delete('/goals/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    await StudyGoal.findOneAndDelete({ _id: req.params.id, userId: oid });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const availableMinutes = Math.min(480, Math.max(30, Number(req.body?.availableMinutes || 150)));
    const date = String(req.body?.date || new Date().toISOString().slice(0, 10));
    const dash = await getUserDashboardData(req.userId!);

    const created = [];
    let budget = availableMinutes;

    if (dash.overview.overdueRevisionsCount + dash.overview.dueTodayRevisionsCount > 0 && budget >= 25) {
      const g = await StudyGoal.create({
        userId: oid,
        date,
        subjectSlug: '',
        title: `Clear ${Math.min(3, dash.overview.overdueRevisionsCount + dash.overview.dueTodayRevisionsCount)} due revision(s)`,
        estimatedMinutes: 25,
        priority: 'high',
      });
      created.push(g);
      budget -= 25;
    }

    for (const rec of dash.recommendations) {
      if (budget < 30) break;
      const mins = Math.min(60, budget);
      const g = await StudyGoal.create({
        userId: oid,
        date,
        subjectSlug: rec.subjectSlug,
        topicId: new mongoose.Types.ObjectId(rec.topicId),
        title: `${rec.type === 'continue' ? 'Finish' : 'Study'}: ${rec.title} (${rec.subjectName})`,
        estimatedMinutes: mins,
        priority: rec.type === 'continue' ? 'high' : 'medium',
      });
      created.push(g);
      budget -= mins;
    }

    res.status(201).json({ goals: created });
  } catch (err) {
    next(err);
  }
});

router.post('/sessions', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = sessionSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const date = new Date().toISOString().slice(0, 10);
    const session = await StudySession.create({
      userId: oid,
      subjectSlug: body.subjectSlug,
      topicId: body.topicId ? new mongoose.Types.ObjectId(body.topicId) : null,
      durationMinutes: body.durationMinutes,
      date,
      mode: body.mode,
      notes: body.notes,
    });

    const xp = Math.max(5, Math.round(body.durationMinutes * 0.5));
    await awardXp(req.userId!, xp);
    await touchStreak(req.userId!);
    await ActivityLog.create({
      userId: oid,
      type: 'study_session',
      title: `Logged ${body.durationMinutes} min ${body.mode} session`,
      description: body.notes || body.subjectSlug || 'Focused study time',
      subjectSlug: body.subjectSlug,
      xpEarned: xp,
    });

    res.status(201).json({ session, xpEarned: xp });
  } catch (err) {
    next(err);
  }
});

export default router;
