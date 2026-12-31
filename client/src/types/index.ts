export type TopicStatus = 'not_started' | 'learning' | 'completed' | 'needs_revision' | 'mastered';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'industry';

export interface User {
  id: string;
  name: string;
  email: string;
  targetRole: string;
  dailyGoalHours: number;
  streak: number;
  longestStreak: number;
  xp: number;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
}

export interface SubjectSummary {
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

export interface TopicProgress {
  status: TopicStatus;
  completed: boolean;
  mastered: boolean;
  notes: string;
  completedSubtopics: string[];
  completedAt: string | null;
  masteredAt: string | null;
  timeSpentMinutes: number;
  revisionCount: number;
}

export interface PracticeProblem {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  pattern?: string;
}

export interface Topic {
  _id: string;
  subjectId: string;
  subjectSlug: string;
  subjectName?: string;
  subjectShortName?: string;
  subjectColor?: string;
  title: string;
  slug: string;
  order: number;
  description: string;
  subtopics: string[];
  difficulty: Difficulty;
  prerequisites: string[];
  practicalExercises: string[];
  suggestedProjects: string[];
  estimatedMinutes: number;
  revisionRequired: boolean;
  interviewQuestions: string[];
  practiceProblems: PracticeProblem[];
  isCustom: boolean;
  progress: TopicProgress;
}

export interface StudyGoal {
  _id: string;
  date: string;
  subjectSlug: string;
  topicId: string | null;
  title: string;
  estimatedMinutes: number;
  actualMinutes: number;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface RevisionItem {
  _id: string;
  topicId: string;
  subjectSlug: string;
  topicTitle: string;
  stage: number;
  intervalDays: number;
  dueDate: string;
  completed: boolean;
  completedAt: string | null;
  qualityRating: number | null;
}

export interface ActivityLogItem {
  _id: string;
  type: string;
  title: string;
  description: string;
  subjectSlug: string;
  topicId: string | null;
  xpEarned: number;
  createdAt: string;
}

export interface AiStatus {
  configured: boolean;
  provider: 'gemini' | 'openai' | 'offline';
  model: string;
}

export interface DashboardData {
  user: User;
  aiStatus: AiStatus;
  overview: {
    totalSubjects: number;
    totalTopics: number;
    completedTopics: number;
    masteredTopics: number;
    learningTopics: number;
    remainingTopics: number;
    overallPercentage: number;
    totalStudyHours: number;
    totalStudyMinutes: number;
    streak: number;
    longestStreak: number;
    avgQuizScore: number | null;
    overdueRevisionsCount: number;
    dueTodayRevisionsCount: number;
  };
  weeklyData: { day: string; date: string; minutes: number; completed: number }[];
  subjects: SubjectSummary[];
  weakSubjects: SubjectSummary[];
  strongSubjects: SubjectSummary[];
  todayGoals: StudyGoal[];
  upcomingRevisions: RevisionItem[];
  recommendations: {
    title: string;
    reason: string;
    subjectSlug: string;
    subjectName: string;
    topicId: string;
    type: string;
  }[];
  recentActivity: ActivityLogItem[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  concept: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizAttempt {
  _id: string;
  subjectSlug: string;
  topicId: string | null;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: QuizQuestion[];
  userAnswers: number[];
  score: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  weakConcepts: string[];
  source: 'ai' | 'curated';
  createdAt: string;
}

export interface BadgeItem {
  code: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
}
