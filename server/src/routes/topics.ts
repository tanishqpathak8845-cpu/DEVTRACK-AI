import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { Topic } from '../models/Topic.js';
import { Subject } from '../models/Subject.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { slugify } from '../data/syllabus/types.js';

const router = Router();

const createTopicSchema = z.object({
  subjectSlug: z.string().min(1),
  title: z.string().min(2).max(120),
  description: z.string().min(2).max(500).default('Custom learning topic'),
  subtopics: z.array(z.string()).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'industry']).default('intermediate'),
  estimatedMinutes: z.number().min(5).max(1000).default(60),
  prerequisites: z.array(z.string()).default([]),
  practicalExercises: z.array(z.string()).default([]),
  suggestedProjects: z.array(z.string()).default([]),
  revisionRequired: z.boolean().default(true),
});

const updateTopicSchema = z.object({
  title: z.string().min(2).max(120).optional(),
  description: z.string().min(2).max(500).optional(),
  subtopics: z.array(z.string()).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'industry']).optional(),
  estimatedMinutes: z.number().min(5).max(1000).optional(),
  order: z.number().optional(),
});

// Global search & filter across complete syllabus
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const q = String(req.query.q || '').trim();
    const subjectSlug = String(req.query.subject || '').trim();
    const difficulty = String(req.query.difficulty || '').trim();
    const status = String(req.query.status || '').trim();
    const limit = Math.min(200, Math.max(1, Number(req.query.limit || 100)));

    const filter: Record<string, unknown> = { $or: [{ ownerId: null }, { ownerId: oid }] };
    if (subjectSlug) filter.subjectSlug = subjectSlug;
    if (difficulty) filter.difficulty = difficulty;
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$and = [
        { $or: [{ title: rx }, { description: rx }, { subtopics: rx }, { subjectSlug: rx }] },
      ];
    }

    const [topics, progressDocs, subjects] = await Promise.all([
      Topic.find(filter).sort({ subjectSlug: 1, order: 1 }).limit(limit).lean(),
      UserTopicProgress.find({ userId: oid }).lean(),
      Subject.find({ $or: [{ ownerId: null }, { ownerId: oid }] }).select('slug name shortName color').lean(),
    ]);

    const pMap = new Map(progressDocs.map((p) => [String(p.topicId), p]));
    const sMap = new Map(subjects.map((s) => [s.slug, s]));

    let results = topics.map((t) => {
      const p = pMap.get(String(t._id));
      const s = sMap.get(t.subjectSlug);
      return {
        ...t,
        subjectName: s?.name || t.subjectSlug,
        subjectShortName: s?.shortName || t.subjectSlug,
        subjectColor: s?.color || '#8b5cf6',
        progress: p || {
          status: 'not_started',
          completed: false,
          mastered: false,
          notes: '',
          completedSubtopics: [],
          completedAt: null,
          masteredAt: null,
          timeSpentMinutes: 0,
        },
      };
    });

    if (status) {
      results = results.filter((t) => t.progress.status === status);
    }

    res.json({ topics: results, total: results.length });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const topic = await Topic.findById(req.params.id).lean();
    if (!topic) {
      res.status(404).json({ error: 'Topic not found' });
      return;
    }
    const [subject, progress] = await Promise.all([
      Subject.findOne({ slug: topic.subjectSlug, $or: [{ ownerId: null }, { ownerId: oid }] }).lean(),
      UserTopicProgress.findOne({ userId: oid, topicId: topic._id }).lean(),
    ]);
    res.json({
      topic: {
        ...topic,
        subjectName: subject?.name || topic.subjectSlug,
        subjectColor: subject?.color || '#8b5cf6',
        progress: progress || {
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
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const body = createTopicSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const subject = await Subject.findOne({
      slug: body.subjectSlug,
      $or: [{ ownerId: null }, { ownerId: oid }],
    });
    if (!subject) {
      res.status(404).json({ error: 'Subject not found' });
      return;
    }

    const lastTopic = await Topic.findOne({ subjectSlug: body.subjectSlug }).sort({ order: -1 }).lean();
    const slug = `${slugify(body.title)}-${Date.now().toString(36)}`;
    const topic = await Topic.create({
      subjectId: subject._id,
      subjectSlug: body.subjectSlug,
      title: body.title,
      slug,
      order: (lastTopic?.order || 0) + 1,
      description: body.description,
      subtopics: body.subtopics,
      difficulty: body.difficulty,
      estimatedMinutes: body.estimatedMinutes,
      prerequisites: body.prerequisites,
      practicalExercises: body.practicalExercises,
      suggestedProjects: body.suggestedProjects,
      revisionRequired: body.revisionRequired,
      isCustom: true,
      ownerId: oid,
    });

    await ActivityLog.create({
      userId: oid,
      type: 'custom_topic_added',
      title: `Added topic: ${topic.title}`,
      description: `Added to ${subject.name}`,
      subjectSlug: subject.slug,
      topicId: topic._id,
      xpEarned: 5,
    });

    res.status(201).json({ topic });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const body = updateTopicSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const topic = await Topic.findOneAndUpdate(
      { _id: req.params.id, $or: [{ ownerId: oid }, { isCustom: true, ownerId: oid }] },
      { $set: body },
      { new: true }
    );
    if (!topic) {
      res.status(404).json({ error: 'Custom topic not found or built-in topic cannot be edited directly' });
      return;
    }
    res.json({ topic });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authReq = req as AuthRequest;
    const oid = new mongoose.Types.ObjectId(authReq.userId!);
    const deleted = await Topic.findOneAndDelete({
      _id: req.params.id,
      isCustom: true,
      ownerId: oid,
    });
    if (!deleted) {
      res.status(404).json({ error: 'Custom topic not found or cannot be deleted' });
      return;
    }
    await UserTopicProgress.deleteMany({ userId: oid, topicId: deleted._id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
