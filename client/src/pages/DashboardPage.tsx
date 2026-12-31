import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Target,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { DashboardData } from '../types';
import { LoadingScreen, ProgressRing, StatCard } from '../components/ui';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<DashboardData>('/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'));
  }, []);

  if (error) {
    return (
      <div className="glass-card p-6 border-rose-500/30 text-rose-300 flex items-center gap-3">
        <AlertCircle className="w-5 h-5" />
        <span>{error}</span>
      </div>
    );
  }
  if (!data) return <LoadingScreen label="Loading your preparation dashboard..." />;

  const { overview, user, aiStatus, weeklyData, subjects, todayGoals, upcomingRevisions, recommendations, recentActivity } = data;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-card p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-violet-600/15 blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            <span className={`w-2 h-2 rounded-full ${aiStatus.configured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {aiStatus.configured ? `AI Mentor Online (${aiStatus.provider})` : 'AI Mentor: Offline Analysis Mode'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, <span className="gradient-text">{user?.name}</span>
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            Goal: {user?.targetRole}. You've completed{' '}
            <span className="text-zinc-100 font-semibold">{overview.completedTopics}</span> of{' '}
            <span className="text-zinc-100 font-semibold">{overview.totalTopics}</span> topics across{' '}
            <span className="text-zinc-100 font-semibold">{overview.totalSubjects}</span> subjects.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link to="/mentor" className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Ask AI Mentor
            </Link>
            <Link to="/subjects" className="btn-ghost px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
              Browse Subjects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-5 z-10">
          <ProgressRing percentage={overview.overallPercentage} size={126} stroke={10} color="#8b5cf6" label="Overall" />
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-400">Mastered</span>
              <span className="font-semibold text-purple-300">{overview.masteredTopics}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-400">Learning</span>
              <span className="font-semibold text-sky-300">{overview.learningTopics}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-400">Remaining</span>
              <span className="font-semibold text-zinc-200">{overview.remainingTopics}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-400">Level {user?.level}</span>
              <span className="font-semibold text-cyan-300">{user?.xp} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <StatCard label="Total Subjects" value={overview.totalSubjects} icon={<BookOpen className="w-4 h-4" />} accent="text-violet-400" />
        <StatCard label="Completed" value={overview.completedTopics} sub={`of ${overview.totalTopics} topics`} icon={<CheckCircle2 className="w-4 h-4" />} accent="text-emerald-400" />
        <StatCard label="Learning Now" value={overview.learningTopics} icon={<Layers className="w-4 h-4" />} accent="text-sky-400" />
        <StatCard label="Daily Streak" value={`${overview.streak}d`} sub={`Best: ${overview.longestStreak}d`} icon={<Flame className="w-4 h-4" />} accent="text-amber-400" />
        <StatCard label="Study Hours" value={`${overview.totalStudyHours}h`} sub={`${overview.totalStudyMinutes} min total`} icon={<Clock className="w-4 h-4" />} accent="text-cyan-400" />
        <StatCard
          label="Revisions Due"
          value={overview.dueTodayRevisionsCount + overview.overdueRevisionsCount}
          sub={`${overview.overdueRevisionsCount} overdue`}
          icon={<RefreshCw className="w-4 h-4" />}
          accent={overview.overdueRevisionsCount > 0 ? 'text-rose-400' : 'text-purple-400'}
        />
      </div>

      {/* Weekly Chart + AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold">Weekly Study Activity</h2>
              <p className="text-xs text-zinc-400">Study minutes logged over the last 7 days</p>
            </div>
            <Link to="/analytics" className="text-xs text-purple-400 hover:underline">
              Full Analytics
            </Link>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="minGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#111118',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="minutes" stroke="#8b5cf6" strokeWidth={2} fill="url(#minGrad)" name="Minutes" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" /> Recommended Next
            </h2>
          </div>
          <div className="space-y-2.5 flex-1">
            {recommendations.map((rec) => (
              <Link
                key={rec.topicId}
                to={`/topics/${rec.topicId}`}
                className="block p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-violet-500/35 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-semibold truncate">{rec.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 shrink-0">
                    {rec.subjectName}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">{rec.reason}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Subject Progress + Today Goals + Revisions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Subject Progress</h2>
            <Link to="/subjects" className="text-xs text-purple-400 hover:underline">
              View All ({subjects.length})
            </Link>
          </div>
          <div className="space-y-3">
            {subjects.slice(0, 8).map((s) => (
              <Link key={s.slug} to={`/subjects/${s.slug}`} className="block group">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium group-hover:text-purple-300 transition-colors truncate">{s.name}</span>
                  <span className="text-zinc-400 shrink-0">
                    {s.completedTopics}/{s.totalTopics} ({s.percentage}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${s.percentage}%`, backgroundColor: s.color }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Target className="w-4 h-4 text-cyan-400" /> Today's Study Goals
            </h2>
            <Link to="/planner" className="text-xs text-purple-400 hover:underline">
              Open Planner
            </Link>
          </div>
          {todayGoals.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">
              No goals set for today yet. Visit the Daily Planner to generate an AI schedule!
            </p>
          ) : (
            <div className="space-y-2">
              {todayGoals.map((g) => (
                <div key={g._id} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                  <span className={g.completed ? 'line-through text-zinc-500 truncate' : 'text-zinc-200 truncate'}>
                    {g.title}
                  </span>
                  <span className="text-zinc-400 shrink-0">{g.estimatedMinutes}m</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-amber-400" /> Upcoming Revisions
            </h2>
            <Link to="/revisions" className="text-xs text-purple-400 hover:underline">
              Revision Center
            </Link>
          </div>
          {upcomingRevisions.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">
              Complete any topic to start automatic spaced-repetition reminders (Day 1, 3, 7, 14, 30).
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingRevisions.map((r) => {
                const overdue = new Date(r.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
                return (
                  <div key={r._id} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                    <div className="truncate">
                      <div className="font-medium truncate">{r.topicTitle}</div>
                      <div className="text-[11px] text-zinc-500">Day {r.stage} review</div>
                    </div>
                    <span className={`shrink-0 font-medium ${overdue ? 'text-rose-400' : 'text-zinc-400'}`}>
                      {new Date(r.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Recent Activity</h2>
          <Link to="/history" className="text-xs text-purple-400 hover:underline">
            Full History
          </Link>
        </div>
        {recentActivity.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">No activity logged yet. Complete your first topic to get started!</p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {recentActivity.slice(0, 6).map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-medium text-zinc-200">{a.title}</div>
                  <div className="text-zinc-500">{a.description}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {a.xpEarned > 0 && (
                    <span className="text-emerald-400 font-medium">+{a.xpEarned} XP</span>
                  )}
                  <span className="text-zinc-500">
                    {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
