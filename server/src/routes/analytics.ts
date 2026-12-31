import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { getUserDashboardData } from '../services/progressService.js';
import { StudySession } from '../models/StudySession.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ActivityLog } from '../models/ActivityLog.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const [dash, sessions, quizzes, logs] = await Promise.all([
      getUserDashboardData(req.userId!),
      StudySession.find({ userId: oid }).sort({ date: 1 }).lean(),
      QuizAttempt.find({ userId: oid }).sort({ createdAt: 1 }).lean(),
      ActivityLog.find({
        userId: oid,
        type: 'topic_completed',
        createdAt: { $gte: new Date(Date.now() - 30 * 86400000) },
      }).lean(),
    ]);

    // 30-day activity series
    const monthlySeries: { date: string; label: string; minutes: number; completed: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      monthlySeries.push({
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        minutes: sessions.filter((s) => s.date === key).reduce((a, b) => a + b.durationMinutes, 0),
        completed: logs.filter((l) => new Date(l.createdAt).toISOString().slice(0, 10) === key).length,
      });
    }

    const activeDaysLast30 = monthlySeries.filter((d) => d.minutes > 0 || d.completed > 0).length;
    const consistencyScore = Math.round((activeDaysLast30 / 30) * 100);

    // Category breakdown
    const catMap = new Map<string, { category: string; completed: number; total: number; mastered: number }>();
    for (const s of dash.subjects) {
      const cur = catMap.get(s.category) || { category: s.category, completed: 0, total: 0, mastered: 0 };
      cur.completed += s.completedTopics;
      cur.total += s.totalTopics;
      cur.mastered += s.masteredTopics;
      catMap.set(s.category, cur);
    }
    const categoryBreakdown = Array.from(catMap.values()).map((c) => ({
      ...c,
      percentage: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
    }));

    const quizTrend = quizzes.slice(-12).map((q) => ({
      title: q.title.length > 18 ? `${q.title.slice(0, 18)}…` : q.title,
      percentage: q.percentage,
      date: new Date(q.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

    res.json({
      overview: { ...dash.overview, consistencyScore, activeDaysLast30 },
      weeklyData: dash.weeklyData,
      monthlySeries,
      categoryBreakdown,
      weakSubjects: dash.weakSubjects,
      strongSubjects: dash.strongSubjects,
      subjects: dash.subjects,
      quizTrend,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
