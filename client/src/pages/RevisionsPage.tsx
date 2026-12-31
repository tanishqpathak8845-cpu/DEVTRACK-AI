import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { api } from '../api/client';
import { RevisionItem } from '../types';
import { LoadingScreen } from '../components/ui';

export default function RevisionsPage() {
  const [data, setData] = useState<{
    overdue: RevisionItem[];
    dueToday: RevisionItem[];
    upcoming: RevisionItem[];
    history: RevisionItem[];
  } | null>(null);

  const load = useCallback(async () => {
    const res = await api<typeof data>('/revisions');
    setData(res);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const complete = async (id: string, rating: number) => {
    await api(`/revisions/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ qualityRating: rating }),
    });
    await load();
  };

  if (!data) return <LoadingScreen label="Loading spaced-repetition schedule..." />;

  const renderItem = (item: RevisionItem, variant: 'overdue' | 'today' | 'upcoming') => (
    <div
      key={item._id}
      className={`glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        variant === 'overdue' ? 'border-rose-500/30' : variant === 'today' ? 'border-amber-500/30' : ''
      }`}
    >
      <div>
        <div className="font-semibold text-sm">{item.topicTitle}</div>
        <div className="text-xs text-zinc-400">
          {item.subjectSlug} • Stage: Day {item.stage} • Due:{' '}
          {new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] text-zinc-500 mr-1">Recall:</span>
        {[
          { r: 2, label: 'Hard', cls: 'hover:border-rose-400/50 text-rose-300' },
          { r: 4, label: 'Good', cls: 'hover:border-amber-400/50 text-amber-300' },
          { r: 5, label: 'Easy', cls: 'hover:border-emerald-400/50 text-emerald-300' },
        ].map((btn) => (
          <button
            key={btn.r}
            onClick={() => complete(item._id, btn.r)}
            className={`btn-ghost px-2.5 py-1 rounded-lg text-xs font-medium ${btn.cls}`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-amber-400" /> Revision Center
        </h1>
        <p className="text-sm text-zinc-400">
          Intelligent spaced repetition schedule: Day 1 → Day 3 → Day 7 → Day 14 → Day 30.
        </p>
      </div>

      {data.overdue.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-rose-400 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Overdue Revisions ({data.overdue.length})
          </h2>
          {data.overdue.map((r) => renderItem(r, 'overdue'))}
        </div>
      )}

      <div className="space-y-2.5">
        <h2 className="text-sm font-semibold text-amber-300 flex items-center gap-1.5">
          <Clock className="w-4 h-4" /> Due Today ({data.dueToday.length})
        </h2>
        {data.dueToday.length === 0 ? (
          <div className="glass-card p-6 text-xs text-zinc-400 text-center">
            All caught up for today! Complete topics to schedule new spaced-repetition reviews.
          </div>
        ) : (
          data.dueToday.map((r) => renderItem(r, 'today'))
        )}
      </div>

      <div className="space-y-2.5">
        <h2 className="text-sm font-semibold text-zinc-200">Upcoming Revisions ({data.upcoming.length})</h2>
        {data.upcoming.length === 0 ? (
          <div className="glass-card p-6 text-xs text-zinc-500 text-center">No upcoming revisions queued.</div>
        ) : (
          data.upcoming.slice(0, 15).map((r) => renderItem(r, 'upcoming'))
        )}
      </div>

      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Revision History
        </h2>
        {data.history.length === 0 ? (
          <p className="text-xs text-zinc-500 py-3 text-center">No completed revisions yet.</p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {data.history.map((h) => (
              <div key={h._id} className="py-2 flex items-center justify-between text-xs">
                <span>{h.topicTitle} (Day {h.stage})</span>
                <span className="text-zinc-400">
                  Recall {h.qualityRating}/5 • {h.completedAt ? new Date(h.completedAt).toLocaleDateString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
