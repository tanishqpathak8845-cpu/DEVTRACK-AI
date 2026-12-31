import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, AuthRequest } from '../middleware/auth.js';
import { Topic } from '../models/Topic.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { awardXp, touchStreak, evaluateAchievements } from '../services/gamificationService.js';
import { scheduleRevisionsForTopic } from '../services/revisionService.js';

const router = Router();

const updateProgressSchema = z.object({
  status: z.enum(['not_started', 'learning', 'completed', 'needs_revision', 'mastered']).optional(),
  completed: z.boolean().optional(),
  mastered: z.boolean().optional(),
  notes: z.string().max(15000).optional(),
  completedSubtopics: z.array(z.string()).optional(),
  addMinutes: z.number().min(0).max(600).optional(),
});

router.patch('/topic/:topicId', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const body = updateProgressSchema.parse(req.body);
    const oid = new mongoose.Types.ObjectId(req.userId!);
    const topic = await Topic.findById(req.params.topicId).lean();
    if (!topic) {
      res.status(404).json({ error: 'Topic not found' });
      return;
    }

    let progress = await UserTopicProgress.findOne({ userId: oid, topicId: topic._id });
    const wasCompleted = Boolean(progress?.completed);
    const wasMastered = Boolean(progress?.mastered);

    if (!progress) {
      progress = new UserTopicProgress({
        userId: oid,
        topicId: topic._id,
        subjectSlug: topic.subjectSlug,
      });
    }

    // Explicitly separate completion from mastery
    if (body.status !== undefined) {
      progress.status = body.status;
      if (body.status === 'completed') {
        progress.completed = true;
      } else if (body.status === 'mastered') {
        progress.completed = true;
        progress.mastered = true;
      } else if (body.status === 'not_started' || body.status === 'learning') {
        progress.completed = false;
        progress.mastered = false;
      }
      // needs_revision keeps completed flag as-is
    }

    if (body.completed !== undefined) {
      progress.completed = body.completed;
      if (body.completed && !['mastered', 'needs_revision'].includes(progress.status)) {
        progress.status = 'completed';
      } else if (!body.completed) {
        progress.mastered = false;
        if (progress.status === 'completed' || progress.status === 'mastered') {
          progress.status = 'learning';
        }
      }
    }

    if (body.mastered !== undefined) {
      progress.mastered = body.mastered;
      if (body.mastered) {
        progress.completed = true;
        progress.status = 'mastered';
      } else if (progress.status === 'mastered') {
        progress.status = progress.completed ? 'completed' : 'learning';
      }
    }

    if (body.notes !== undefined) progress.notes = body.notes;
    if (body.completedSubtopics !== undefined) progress.completedSubtopics = body.completedSubtopics;
    if (body.addMinutes) progress.timeSpentMinutes = (progress.timeSpentMinutes || 0) + body.addMinutes;

    progress.lastStudiedAt = new Date();
    if (progress.completed && !wasCompleted) {
      progress.completedAt = new Date();
    } else if (!progress.completed) {
      progress.completedAt = null;
    }
    if (progress.mastered && !wasMastered) {
      progress.masteredAt = new Date();
    } else if (!progress.mastered) {
      progress.masteredAt = null;
    }

    await progress.save();

    let xpEarned = 0;
    if (progress.completed && !wasCompleted) {
      xpEarned = topic.difficulty === 'beginner' ? 30 : topic.difficulty === 'intermediate' ? 50 : 80;
      await awardXp(req.userId!, xpEarned);
      await touchStreak(req.userId!);
      await scheduleRevisionsForTopic(req.userId!, String(topic._id), topic.subjectSlug);
      await ActivityLog.create({
        userId: oid,
        type: 'topic_completed',
        title: `Completed: ${topic.title}`,
        description: `${topic.subjectSlug} (${topic.difficulty})`,
        subjectSlug: topic.subjectSlug,
        topicId: topic._id,
        xpEarned,
      });
    } else if (!progress.completed && wasCompleted) {
      await ActivityLog.create({
        userId: oid,
        type: 'topic_reopened',
        title: `Reopened: ${topic.title}`,
        description: `Moved back to ${progress.status.replace('_', ' ')}`,
        subjectSlug: topic.subjectSlug,
        topicId: topic._id,
        xpEarned: 0,
      });
    }

    if (progress.mastered && !wasMastered) {
      await awardXp(req.userId!, 40);
      await touchStreak(req.userId!);
      await ActivityLog.create({
        userId: oid,
        type: 'topic_mastered',
        title: `Mastered: ${topic.title}`,
        description: `Achieved mastery in ${topic.subjectSlug}`,
        subjectSlug: topic.subjectSlug,
        topicId: topic._id,
        xpEarned: 40,
      });
    }

    const newAchievements = await evaluateAchievements(req.userId!);

    res.json({ progress, xpEarned, newAchievements });
  } catch (err) {
    next(err);
  }
});

export default router;
