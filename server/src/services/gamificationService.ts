import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Achievement } from '../models/Achievement.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { UserTopicProgress } from '../models/UserTopicProgress.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { RevisionItem } from '../models/RevisionItem.js';

export interface BadgeDef {
  code: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  xpReward: number;
}

export const BADGE_CATALOG: BadgeDef[] = [
  { code: 'first_topic', title: 'First Step', description: 'Complete your first topic', category: 'Milestone', icon: 'CheckCircle2', xpReward: 50 },
  { code: 'topics_10', title: 'First 10 Topics', description: 'Complete 10 topics across any subjects', category: 'Milestone', icon: 'Target', xpReward: 150 },
  { code: 'topics_50', title: 'Momentum Builder', description: 'Complete 50 topics in your roadmap', category: 'Milestone', icon: 'Flame', xpReward: 400 },
  { code: 'topics_100', title: 'Century Scholar', description: 'Complete 100 topics across the syllabus', category: 'Milestone', icon: 'Trophy', xpReward: 800 },
  { code: 'dsa_beginner', title: 'DSA Beginner', description: 'Complete 5 topics in Data Structures & Algorithms', category: 'Track', icon: 'GitBranch', xpReward: 200 },
  { code: 'dsa_warrior', title: 'DSA Warrior', description: 'Complete 25 topics in Data Structures & Algorithms', category: 'Track', icon: 'Swords', xpReward: 600 },
  { code: 'python_explorer', title: 'Python Explorer', description: 'Complete 8 topics in Python Programming', category: 'Track', icon: 'Code2', xpReward: 200 },
  { code: 'frontend_dev', title: 'Frontend Developer', description: 'Complete 15 topics across HTML, CSS, JS, TS & React', category: 'Track', icon: 'Layers', xpReward: 350 },
  { code: 'backend_dev', title: 'Backend Developer', description: 'Complete 10 topics across Backend & Databases', category: 'Track', icon: 'Server', xpReward: 350 },
  { code: 'ai_builder', title: 'AI Builder', description: 'Complete 10 topics across AI, ML, DL, GenAI & AI Full-Stack', category: 'Track', icon: 'Sparkles', xpReward: 500 },
  { code: 'fullstack_dev', title: 'Full-Stack Developer', description: 'Unlock both Frontend and Backend badges', category: 'Track', icon: 'Rocket', xpReward: 700 },
  { code: 'mastery_5', title: 'True Mastery', description: 'Master 5 topics (beyond just completing them)', category: 'Mastery', icon: 'Crown', xpReward: 250 },
  { code: 'quiz_taker', title: 'Tested & Ready', description: 'Complete 3 topic or subject quizzes', category: 'Assessment', icon: 'ClipboardCheck', xpReward: 150 },
  { code: 'quiz_ace', title: 'Quiz Ace', description: 'Score 80% or higher on a quiz', category: 'Assessment', icon: 'Award', xpReward: 200 },
  { code: 'revision_hero', title: 'Revision Hero', description: 'Complete 5 spaced-repetition revisions', category: 'Retention', icon: 'RefreshCw', xpReward: 200 },
  { code: 'streak_7', title: '7-Day Streak', description: 'Study consistently for 7 days in a row', category: 'Consistency', icon: 'Zap', xpReward: 300 },
];

export function levelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number; progressPct: number } {
  // Progressive curve: level 1 = 0-249, level 2 = 250-599, etc.
  let level = 1;
  let threshold = 250;
  let spent = 0;
  while (xp >= spent + threshold) {
    spent += threshold;
    level++;
    threshold = Math.round(250 * Math.pow(1.25, level - 1));
  }
  const currentXp = xp - spent;
  return {
    level,
    currentXp,
    nextLevelXp: threshold,
    progressPct: Math.min(100, Math.round((currentXp / threshold) * 100)),
  };
}

export async function awardXp(userId: string, amount: number): Promise<void> {
  if (amount <= 0) return;
  const user = await User.findById(userId);
  if (!user) return;
  user.xp = Math.max(0, (user.xp || 0) + amount);
  user.level = levelFromXp(user.xp).level;
  await user.save();
}

export async function touchStreak(userId: string): Promise<void> {
  const user = await User.findById(userId);
  if (!user) return;
  const today = new Date().toISOString().slice(0, 10);
  if (user.lastActiveDate === today) return;

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);

  if (user.lastActiveDate === yesterday) {
    user.streak = (user.streak || 0) + 1;
  } else {
    user.streak = 1;
  }
  user.longestStreak = Math.max(user.longestStreak || 0, user.streak);
  user.lastActiveDate = today;
  await user.save();
}

export async function evaluateAchievements(userId: string): Promise<BadgeDef[]> {
  const oid = new mongoose.Types.ObjectId(userId);
  const [user, existing, progressDocs, quizDocs, completedRevisions] = await Promise.all([
    User.findById(oid),
    Achievement.find({ userId: oid }).lean(),
    UserTopicProgress.find({ userId: oid, completed: true }).lean(),
    QuizAttempt.find({ userId: oid }).lean(),
    RevisionItem.countDocuments({ userId: oid, completed: true }),
  ]);
  if (!user) return [];

  const unlockedSet = new Set(existing.map((a) => a.code));
  const totalCompleted = progressDocs.length;
  const totalMastered = progressDocs.filter((p) => p.mastered).length;
  const countBySlug = (slugs: string[]) =>
    progressDocs.filter((p) => slugs.includes(p.subjectSlug)).length;

  const dsaCount = countBySlug(['dsa']);
  const pyCount = countBySlug(['python-programming']);
  const feCount = countBySlug(['html', 'css', 'javascript', 'typescript', 'frontend-frameworks']);
  const beCount = countBySlug(['backend-development', 'databases']);
  const aiCount = countBySlug(['ai-fundamentals', 'math-for-ai', 'machine-learning', 'deep-learning', 'generative-ai', 'ai-fullstack']);

  const checks: Record<string, boolean> = {
    first_topic: totalCompleted >= 1,
    topics_10: totalCompleted >= 10,
    topics_50: totalCompleted >= 50,
    topics_100: totalCompleted >= 100,
    dsa_beginner: dsaCount >= 5,
    dsa_warrior: dsaCount >= 25,
    python_explorer: pyCount >= 8,
    frontend_dev: feCount >= 15,
    backend_dev: beCount >= 10,
    ai_builder: aiCount >= 10,
    fullstack_dev: (unlockedSet.has('frontend_dev') || feCount >= 15) && (unlockedSet.has('backend_dev') || beCount >= 10),
    mastery_5: totalMastered >= 5,
    quiz_taker: quizDocs.length >= 3,
    quiz_ace: quizDocs.some((q) => q.percentage >= 80),
    revision_hero: completedRevisions >= 5,
    streak_7: (user.streak || 0) >= 7,
  };

  const newlyUnlocked: BadgeDef[] = [];
  for (const badge of BADGE_CATALOG) {
    if (!unlockedSet.has(badge.code) && checks[badge.code]) {
      await Achievement.create({
        userId: oid,
        code: badge.code,
        title: badge.title,
        description: badge.description,
        category: badge.category,
        icon: badge.icon,
        xpReward: badge.xpReward,
        unlockedAt: new Date(),
      });
      await awardXp(userId, badge.xpReward);
      await ActivityLog.create({
        userId: oid,
        type: 'achievement_unlocked',
        title: `Unlocked: ${badge.title}`,
        description: badge.description,
        xpEarned: badge.xpReward,
      });
      newlyUnlocked.push(badge);
    }
  }
  return newlyUnlocked;
}
