import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { Subject } from '../models/Subject.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateQuizQuestions } from '../services/quizService.js';
import { awardXp, touchStreak, evaluateAchievements } from '../services/gamificationService.js';
import { adjustRevisionAfterQuiz } from '../services/revisionService.js';

const router = Router();

const generateSchema = z.object({
  subjectSlug: z.string().min(1),
  topicId: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  count: z.number().min(3).max(10).default(5),
});

const submitSchema = z.object({
  subjectSlug: z.string().min(1),
  topicId: z.string().nullable().optional(),
  title: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  source: z.enum(['ai', 'curated']).default('curated'),
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctIndex: z.number(),
      explanation: z.string().default(''),
      concept: z.string().default('General'),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    })
  ),
  userAnswers: z.array(z.number()),
  durationSeconds: z.number().min(0).default(0),
});

router.get('/history', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const attempts = await QuizAttempt.find({ userId: oid }).sort({ createdAt: -1 }).limit(30).lean();
    res.json({ attempts });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = generateSchema.parse(req.body);
    const subject = await Subject.findOne({ slug: body.subjectSlug }).lean();
    if (!subject) {
      res.status(404).json({ error: 'Subject not found' });
      return;
    }
    const quiz = await generateQuizQuestions({
      subjectSlug: body.subjectSlug,
      subjectName: subject.name,
      topicId: body.topicId,
      difficulty: body.difficulty,
      count: body.count,
    });
    res.json({
      subjectSlug: body.subjectSlug,
      subjectName: subject.name,
      topicId: body.topicId || null,
      difficulty: body.difficulty,
      ...quiz,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/submit', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = submitSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);

    let score = 0;
    const weakConceptsSet = new Set<string>();
    body.questions.forEach((q, idx) => {
      if (body.userAnswers[idx] === q.correctIndex) {
        score++;
      } else if (q.concept) {
        weakConceptsSet.add(q.concept);
      }
    });

    const totalQuestions = body.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const weakConcepts = Array.from(weakConceptsSet);

    const attempt = await QuizAttempt.create({
      userId: oid,
      subjectSlug: body.subjectSlug,
      topicId: body.topicId ? new mongoose.Types.ObjectId(body.topicId) : null,
      title: body.title,
      difficulty: body.difficulty,
      questions: body.questions,
      userAnswers: body.userAnswers,
      score,
      totalQuestions,
      percentage,
      durationSeconds: body.durationSeconds,
      weakConcepts,
      source: body.source,
    });

    // Note: Passing a quiz does NOT automatically mark a topic completed (per requirements).
    if (body.topicId) {
      await adjustRevisionAfterQuiz(req.userId!, body.topicId, body.subjectSlug, percentage);
    }

    const xpEarned = Math.max(15, Math.round(percentage * 0.6));
    await awardXp(req.userId!, xpEarned);
    await touchStreak(req.userId!);
    await ActivityLog.create({
      userId: oid,
      type: 'quiz_completed',
      title: `Quiz: ${body.title} — ${percentage}%`,
      description: `Scored ${score}/${totalQuestions}${weakConcepts.length ? ` • Review: ${weakConcepts.slice(0, 3).join(', ')}` : ''}`,
      subjectSlug: body.subjectSlug,
      topicId: body.topicId ? new mongoose.Types.ObjectId(body.topicId) : null,
      xpEarned,
    });

    const newAchievements = await evaluateAchievements(req.userId!);

    res.status(201).json({ attempt, xpEarned, newAchievements });
  } catch (err) {
    next(err);
  }
});

export default router;
