import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { api } from '../api/client';
import { ActivityLogItem } from '../types';
import { LoadingScreen } from '../components/ui';

export default function HistoryPage() {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');

  useEffect(() => {
    setLoading(true);
    api<{ logs: ActivityLogItem[] }>(`/history${type ? `?type=${type}` : ''}`)
      .then((d) => setLogs(d.logs))
      .finally(() => setLoading(false));
  }, [type]);

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-cyan-400" /> Study History
          </h1>
          <p className="text-sm text-zinc-400">Permanent timeline of every completion, quiz, revision, and focus block.</p>
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)} className="input-field px-3 py-2 text-xs">
          <option value="" className="bg-zinc-900">All Events</option>
          <option value="topic_completed" className="bg-zinc-900">Topics Completed</option>
          <option value="topic_mastered" className="bg-zinc-900">Topics Mastered</option>
          <option value="quiz_completed" className="bg-zinc-900">Quizzes</option>
          <option value="revision_completed" className="bg-zinc-900">Revisions</option>
          <option value="study_session" className="bg-zinc-900">Focus Sessions</option>
          <option value="achievement_unlocked" className="bg-zinc-900">Achievements</option>
        </select>
      </div>

      {loading ? (
        <LoadingScreen label="Loading history..." />
      ) : logs.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-zinc-400">No history events found yet.</div>
      ) : (
        <div className="glass-card divide-y divide-white/[0.06]">
          {logs.map((l) => (
            <div key={l._id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-semibold text-zinc-100">{l.title}</div>
                <div className="text-zinc-400 mt-0.5">{l.description}</div>
              </div>
              <div className="text-right shrink-0">
                {l.xpEarned > 0 && <div className="text-emerald-400 font-semibold">+{l.xpEarned} XP</div>}
                <div className="text-zinc-500">{new Date(l.createdAt).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
