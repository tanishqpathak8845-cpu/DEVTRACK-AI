import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Printer } from 'lucide-react';
import { api } from '../api/client';
import { LoadingScreen, StatCard } from '../components/ui';

interface AnalyticsPayload {
  overview: {
    overallPercentage: number;
    completedTopics: number;
    totalTopics: number;
    masteredTopics: number;
    totalStudyHours: number;
    streak: number;
    consistencyScore: number;
    activeDaysLast30: number;
    avgQuizScore: number | null;
  };
  monthlySeries: { date: string; label: string; minutes: number; completed: number }[];
  categoryBreakdown: { category: string; completed: number; total: number; percentage: number }[];
  quizTrend: { title: string; percentage: number; date: string }[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    api<AnalyticsPayload>('/analytics').then(setData);
  }, []);

  if (!data) return <LoadingScreen label="Computing analytics..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-purple-400" /> Analytics & Progress Reports
          </h1>
          <p className="text-sm text-zinc-400">Real metrics computed from your saved study sessions, completions, and quizzes.</p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print btn-ghost px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
        >
          <Printer className="w-4 h-4" /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Overall Preparation" value={`${data.overview.overallPercentage}%`} sub={`${data.overview.completedTopics}/${data.overview.totalTopics} topics`} icon={<BarChart3 className="w-4 h-4" />} />
        <StatCard label="Consistency Score" value={`${data.overview.consistencyScore}%`} sub={`${data.overview.activeDaysLast30}/30 active days`} icon={<BarChart3 className="w-4 h-4" />} accent="text-emerald-400" />
        <StatCard label="Total Study Hours" value={`${data.overview.totalStudyHours}h`} sub={`Streak: ${data.overview.streak}d`} icon={<BarChart3 className="w-4 h-4" />} accent="text-cyan-400" />
        <StatCard label="Avg Quiz Score" value={data.overview.avgQuizScore !== null ? `${data.overview.avgQuizScore}%` : '—'} sub={`${data.overview.masteredTopics} mastered`} icon={<BarChart3 className="w-4 h-4" />} accent="text-amber-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold mb-4">30-Day Study Minutes</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={10} interval={4} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: '#111118', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="minutes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold mb-4">Completion by Category (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" domain={[0, 100]} stroke="#71717a" fontSize={11} />
                <YAxis type="category" dataKey="category" stroke="#71717a" fontSize={10} width={125} />
                <Tooltip contentStyle={{ background: '#111118', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="percentage" fill="#22d3ee" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {data.quizTrend.length > 0 && (
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold mb-4">Quiz Score Trend</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.quizTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: '#111118', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="percentage" stroke="#4ade80" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
