import mongoose from 'mongoose';
import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { StudySession } from '../models/StudySession.js';
import { StudyGoal } from '../models/StudyGoal.js';
import { RevisionItem } from '../models/RevisionItem.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { User } from '../models/User.js';
import { levelFromXp } from './gamificationService.js';

type StudySessionRow = { date: string; durationMinutes: number };
type TopicRecommendationRow = {
  _id: mongoose.Types.ObjectId;
  subjectSlug: string;
  title: string;
  difficulty: string;
};
type RevisionRow = { dueDate: Date | string };
type QuizRow = { percentage: number };

export interface SubjectProgressSummary {
  _id: string;
  slug: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  icon: string;
  color: string;
  order: number;
  isCustom: boolean;
  totalTopics: number;
  completedTopics: number;
  masteredTopics: number;
  learningTopics: number;
  needsRevisionTopics: number;
  remainingTopics: number;
  percentage: number;
  masteryPercentage: number;
  estimatedRemainingMinutes: number;
}

export async function getUserSubjectsWithProgress(userId: string): Promise<SubjectProgressSummary[]> {
  const oid = new mongoose.Types.ObjectId(userId);
  const [subjects, topics, progressDocs] = await Promise.all([
    Subject.find({ $or: [{ ownerId: null }, { ownerId: oid }] })
      .sort({ order: 1, name: 1 })
      .lean(),
    Topic.find({ $or: [{ ownerId: null }, { ownerId: oid }] }).lean(),
    UserTopicProgress.find({ userId: oid }).lean(),
  ]);

  const progressMap = new Map<string, typeof progressDocs[number]>();
  for (const p of progressDocs) {
    progressMap.set(String(p.topicId), p);
  }

  const topicsBySubject = new Map<string, typeof topics>();
  for (const t of topics) {
    const arr = topicsBySubject.get(t.subjectSlug) || [];
    arr.push(t);
    topicsBySubject.set(t.subjectSlug, arr);
  }

  return subjects.map((s) => {
    const sTopics = topicsBySubject.get(s.slug) || [];
    let completed = 0;
    let mastered = 0;
    let learning = 0;
    let needsRevision = 0;
    let remainingMinutes = 0;

    for (const t of sTopics) {
      const p = progressMap.get(String(t._id));
      if (p?.completed) completed++;
      else remainingMinutes += t.estimatedMinutes || 60;
      if (p?.mastered) mastered++;
      if (p?.status === 'learning') learning++;
      if (p?.status === 'needs_revision') needsRevision++;
    }

    const total = sTopics.length;
    return {
      _id: String(s._id),
      slug: s.slug,
      name: s.name,
      shortName: s.shortName,
      category: s.category,
      description: s.description,
      icon: s.icon,
      color: s.color,
      order: s.order,
      isCustom: s.isCustom,
      totalTopics: total,
      completedTopics: completed,
      masteredTopics: mastered,
      learningTopics: learning,
      needsRevisionTopics: needsRevision,
      remainingTopics: Math.max(0, total - completed),
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      masteryPercentage: total > 0 ? Math.round((mastered / total) * 100) : 0,
      estimatedRemainingMinutes: remainingMinutes,
    };
  });
}

export async function getUserDashboardData(userId: string) {
  const oid = new mongoose.Types.ObjectId(userId);
  const todayStr = new Date().toISOString().slice(0, 10);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [user, subjects, sessions, todayGoals, revisions, quizzes, recentActivity, topics] =
    await Promise.all([
      User.findById(oid).select('-passwordHash').lean(),
      getUserSubjectsWithProgress(userId),
      StudySession.find({ userId: oid }).sort({ date: -1 }).lean(),
      StudyGoal.find({ userId: oid, date: todayStr }).sort({ priority: -1, createdAt: 1 }).lean(),
      RevisionItem.find({ userId: oid, completed: false }).sort({ dueDate: 1 }).lean(),
      QuizAttempt.find({ userId: oid }).sort({ createdAt: -1 }).limit(20).lean(),
      ActivityLog.find({ userId: oid }).sort({ createdAt: -1 }).limit(12).lean(),
      Topic.find({ $or: [{ ownerId: null }, { ownerId: oid }] }).sort({ order: 1 }).lean(),
    ]);

  const totalSubjects = subjects.length;
  const totalTopics = subjects.reduce((acc: number, s: SubjectProgressSummary) => acc + s.totalTopics, 0);
  const completedTopics = subjects.reduce((acc: number, s: SubjectProgressSummary) => acc + s.completedTopics, 0);
  const masteredTopics = subjects.reduce((acc: number, s: SubjectProgressSummary) => acc + s.masteredTopics, 0);
  const learningTopics = subjects.reduce((acc: number, s: SubjectProgressSummary) => acc + s.learningTopics, 0);
  const remainingTopics = Math.max(0, totalTopics - completedTopics);
  const overallPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const totalStudyMinutes = sessions.reduce((acc: number, s: StudySessionRow) => acc + s.durationMinutes, 0);

  // Weekly chart (last 7 days)
  const weeklyData: { day: string; date: string; minutes: number; completed: number }[] = [];
  const dayLogs = await ActivityLog.find({
    userId: oid,
    type: 'topic_completed',
    createdAt: { $gte: new Date(Date.now() - 7 * 86400000) },
  }).lean();

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const mins = sessions
      .filter((s: StudySessionRow) => s.date === dateKey)
      .reduce((acc: number, s: StudySessionRow) => acc + s.durationMinutes, 0);
    const comp = dayLogs.filter((l) => new Date(l.createdAt).toISOString().slice(0, 10) === dateKey).length;
    weeklyData.push({ day: label, date: dateKey, minutes: mins, completed: comp });
  }

  // Weak & strong subjects
  const startedSubjects = subjects.filter((s: SubjectProgressSummary) => s.completedTopics > 0 || s.learningTopics > 0);
  const weakSubjects = [...subjects]
    .filter((s) => s.totalTopics > 0)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 5);
  const strongSubjects = [...startedSubjects]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5);

  // Smart recommendations based on actual progress
  const progressAll = await UserTopicProgress.find({ userId: oid }).lean();
  const completedIds = new Set(progressAll.filter((p) => p.completed).map((p) => String(p.topicId)));
  const learningIds = new Set(progressAll.filter((p) => p.status === 'learning').map((p) => String(p.topicId)));

  const priorityOrder = ['dsa', 'python-programming', 'javascript', 'frontend-frameworks', 'backend-development', 'generative-ai'];
  const recommendations: { title: string; reason: string; subjectSlug: string; subjectName: string; topicId: string; type: string }[] = [];

  // First recommend currently learning topics
  for (const t of topics) {
    if (learningIds.has(String(t._id)) && !completedIds.has(String(t._id)) && recommendations.length < 2) {
      const s = subjects.find((x: SubjectProgressSummary) => x.slug === t.subjectSlug);
      recommendations.push({
        title: t.title,
        reason: 'Currently in progress — finish this to keep momentum.',
        subjectSlug: t.subjectSlug,
        subjectName: s?.shortName || t.subjectSlug,
        topicId: String(t._id),
        type: 'continue',
      });
    }
  }

  // Then next unstarted topic in priority tracks
  for (const slug of priorityOrder) {
    if (recommendations.length >= 5) break;
    const nextTopic = topics.find((t: TopicRecommendationRow) => t.subjectSlug === slug && !completedIds.has(String(t._id)) && !learningIds.has(String(t._id)));
    if (nextTopic) {
      const s = subjects.find((x: SubjectProgressSummary) => x.slug === slug);
      recommendations.push({
        title: nextTopic.title,
        reason: `Next up in ${s?.name || slug} (${nextTopic.difficulty})`,
        subjectSlug: slug,
        subjectName: s?.shortName || slug,
        topicId: String(nextTopic._id),
        type: 'next',
      });
    }
  }

  const overdueRevisions = revisions.filter((r: RevisionRow) => new Date(r.dueDate) < startOfToday);
  const dueTodayRevisions = revisions.filter(
    (r: RevisionRow) => new Date(r.dueDate) >= startOfToday && new Date(r.dueDate) <= endOfToday
  );

  const xpInfo = levelFromXp(user?.xp || 0);
  const avgQuizScore =
    quizzes.length > 0
      ? Math.round(quizzes.reduce((sum: number, q: QuizRow) => sum + q.percentage, 0) / quizzes.length)
      : null;

  return {
    user: user ? { ...user, ...xpInfo } : null,
    overview: {
      totalSubjects,
      totalTopics,
      completedTopics,
      masteredTopics,
      learningTopics,
      remainingTopics,
      overallPercentage,
      totalStudyHours: Number((totalStudyMinutes / 60).toFixed(1)),
      totalStudyMinutes,
      streak: user?.streak || 0,
      longestStreak: user?.longestStreak || 0,
      avgQuizScore,
      overdueRevisionsCount: overdueRevisions.length,
      dueTodayRevisionsCount: dueTodayRevisions.length,
    },
    weeklyData,
    subjects,
    weakSubjects,
    strongSubjects,
    todayGoals,
    upcomingRevisions: revisions.slice(0, 6),
    recommendations,
    recentActivity,
  };
}
