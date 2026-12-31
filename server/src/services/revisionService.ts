import mongoose from 'mongoose';
import { RevisionItem } from '../models/RevisionItem.js';
import { Topic } from '../models/Topic.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';

export const REVISION_STAGES = [1, 3, 7, 14, 30];

export async function scheduleRevisionsForTopic(
  userId: string,
  topicId: string,
  subjectSlug: string
): Promise<void> {
  const oid = new mongoose.Types.ObjectId(userId);
  const tid = new mongoose.Types.ObjectId(topicId);

  const topic = await Topic.findById(tid).lean();
  if (!topic || !topic.revisionRequired) return;

  // Avoid creating duplicate pending revisions
  const existing = await RevisionItem.findOne({ userId: oid, topicId: tid, completed: false }).lean();
  if (existing) return;

  const now = new Date();
  const stage1Due = new Date(now);
  stage1Due.setDate(stage1Due.getDate() + 1);

  await RevisionItem.create({
    userId: oid,
    topicId: tid,
    subjectSlug,
    topicTitle: topic.title,
    stage: 1,
    intervalDays: 1,
    dueDate: stage1Due,
    completed: false,
  });

  await UserTopicProgress.findOneAndUpdate(
    { userId: oid, topicId: tid },
    { $set: { nextRevisionAt: stage1Due } }
  );
}

export async function completeRevisionAndScheduleNext(
  userId: string,
  revisionId: string,
  qualityRating: number = 4
): Promise<{ nextRevision: typeof RevisionItem.prototype | null }> {
  const oid = new mongoose.Types.ObjectId(userId);
  const item = await RevisionItem.findOne({ _id: revisionId, userId: oid });
  if (!item) throw Object.assign(new Error('Revision item not found'), { status: 404 });

  item.completed = true;
  item.completedAt = new Date();
  item.qualityRating = Math.min(5, Math.max(1, qualityRating));
  await item.save();

  // Adapt next stage based on recall quality
  const currentIdx = REVISION_STAGES.indexOf(item.stage);
  let nextStage: number | null = null;
  if (qualityRating <= 2) {
    // Weak recall -> reset to Day 1
    nextStage = 1;
  } else if (currentIdx >= 0 && currentIdx < REVISION_STAGES.length - 1) {
    nextStage = REVISION_STAGES[currentIdx + 1];
  } else if (currentIdx === -1) {
    nextStage = 3;
  }

  let nextRevision = null;
  if (nextStage !== null) {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + nextStage);
    nextRevision = await RevisionItem.create({
      userId: oid,
      topicId: item.topicId,
      subjectSlug: item.subjectSlug,
      topicTitle: item.topicTitle,
      stage: nextStage,
      intervalDays: nextStage,
      dueDate,
      completed: false,
    });
  }

  await UserTopicProgress.findOneAndUpdate(
    { userId: oid, topicId: item.topicId },
    {
      $inc: { revisionCount: 1 },
      $set: {
        nextRevisionAt: nextRevision ? nextRevision.dueDate : null,
        lastStudiedAt: new Date(),
      },
    }
  );

  return { nextRevision };
}

export async function adjustRevisionAfterQuiz(
  userId: string,
  topicId: string,
  subjectSlug: string,
  percentage: number
): Promise<void> {
  const oid = new mongoose.Types.ObjectId(userId);
  const tid = new mongoose.Types.ObjectId(topicId);
  const topic = await Topic.findById(tid).lean();
  if (!topic) return;

  if (percentage < 60) {
    // Weak quiz performance -> schedule an urgent Day-1 revision
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const pending = await RevisionItem.findOne({ userId: oid, topicId: tid, completed: false });
    if (pending) {
      pending.dueDate = tomorrow;
      pending.intervalDays = 1;
      pending.stage = 1;
      await pending.save();
    } else {
      await RevisionItem.create({
        userId: oid,
        topicId: tid,
        subjectSlug,
        topicTitle: topic.title,
        stage: 1,
        intervalDays: 1,
        dueDate: tomorrow,
        completed: false,
      });
    }
    await UserTopicProgress.findOneAndUpdate(
      { userId: oid, topicId: tid },
      { $set: { nextRevisionAt: tomorrow, status: 'needs_revision' } }
    );
  }
}
