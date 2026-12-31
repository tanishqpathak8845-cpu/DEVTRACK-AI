import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { getUserSubjectsWithProgress } from '../services/progressService.js';
import { slugify } from '../data/syllabus/types.js';

const router = Router();

const createSubjectSchema = z.object({
  name: z.string().min(2).max(80),
  shortName: z.string().min(1).max(20).optional(),
  category: z
    .enum([
      'Programming Languages',
      'Web Development',
      'DSA & Problem Solving',
      'Core CS',
      'Artificial Intelligence',
      'Engineering & Cloud',
      'Career & Fundamentals',
      'Custom',
    ])
    .default('Custom'),
  description: z.string().min(4).max(400),
  color: z.string().default('#8b5cf6'),
  icon: z.string().default('BookOpen'),
});

router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const subjects = await getUserSubjectsWithProgress(authReq.userId!);
    res.json({ subjects });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const body = createSubjectSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const slug = `${slugify(body.name)}-${Date.now().toString(36)}`;

    const subject = await Subject.create({
      slug,
      name: body.name,
      shortName: body.shortName || body.name.slice(0, 12),
      category: body.category,
      description: body.description,
      color: body.color,
      icon: body.icon,
      order: 99,
      isCustom: true,
      ownerId: oid,
    });

    await ActivityLog.create({
      userId: oid,
      type: 'custom_subject_added',
      title: `Created custom subject: ${subject.name}`,
      description: subject.description,
      subjectSlug: subject.slug,
      xpEarned: 10,
    });

    res.status(201).json({ subject });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const { slug } = req.params;
    const subject = await Subject.findOne({
      slug,
      $or: [{ ownerId: null }, { ownerId: oid }],
    }).lean();

    if (!subject) {
      res.status(404).json({ error: 'Subject not found' });
      return;
    }

    const [topics, progressDocs] = await Promise.all([
      Topic.find({ subjectSlug: slug, $or: [{ ownerId: null }, { ownerId: oid }] })
        .sort({ order: 1, title: 1 })
        .lean(),
      UserTopicProgress.find({ userId: oid, subjectSlug: slug }).lean(),
    ]);

    const pMap = new Map(progressDocs.map((p) => [String(p.topicId), p]));
    const enrichedTopics = topics.map((t) => {
      const p = pMap.get(String(t._id));
      return {
        ...t,
        progress: p || {
          status: 'not_started',
          completed: false,
          mastered: false,
          notes: '',
          completedSubtopics: [],
          completedAt: null,
          masteredAt: null,
          timeSpentMinutes: 0,
          revisionCount: 0,
        },
      };
    });

    const completedCount = enrichedTopics.filter((t) => t.progress.completed).length;
    const masteredCount = enrichedTopics.filter((t) => t.progress.mastered).length;
    const total = enrichedTopics.length;

    res.json({
      subject: {
        ...subject,
        totalTopics: total,
        completedTopics: completedCount,
        masteredTopics: masteredCount,
        remainingTopics: Math.max(0, total - completedCount),
        percentage: total > 0 ? Math.round((completedCount / total) * 100) : 0,
        masteryPercentage: total > 0 ? Math.round((masteredCount / total) * 100) : 0,
      },
      topics: enrichedTopics,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:slug', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const subject = await Subject.findOneAndDelete({
      slug: req.params.slug,
      isCustom: true,
      ownerId: oid,
    });
    if (!subject) {
      res.status(404).json({ error: 'Custom subject not found or cannot be deleted' });
      return;
    }
    await Topic.deleteMany({ subjectSlug: req.params.slug, ownerId: oid });
    await UserTopicProgress.deleteMany({ userId: oid, subjectSlug: req.params.slug });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
