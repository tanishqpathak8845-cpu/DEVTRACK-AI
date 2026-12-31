import React, { useEffect, useState, useCallback } from 'react';
import { CalendarClock, Check, Plus, Sparkles, Trash2, Clock, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { StudyGoal, SubjectSummary } from '../types';
import { LoadingScreen } from '../components/ui';

export default function PlannerPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [pendingOlder, setPendingOlder] = useState<StudyGoal[]>([]);
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await api<{ goals: StudyGoal[]; pendingOlder: StudyGoal[] }>(`/planner/goals?date=${date}`);
    setGoals(data.goals);
    setPendingOlder(data.pendingOlder);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    api<{ subjects: SubjectSummary[] }>('/subjects').then((d) => setSubjects(d.subjects));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api('/planner/goals', {
      method: 'POST',
      body: JSON.stringify({ date, title: title.trim(), subjectSlug, estimatedMinutes, priority }),
    });
    setTitle('');
    await load();
  };

  const toggleGoal = async (g: StudyGoal) => {
    await api(`/planner/goals/${g._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: !g.completed, actualMinutes: g.actualMinutes || g.estimatedMinutes }),
    });
    await load();
  };

  const rescheduleToday = async (g: StudyGoal) => {
    await api(`/planner/goals/${g._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ date: today }),
    });
    await load();
  };

  const deleteGoal = async (id: string) => {
    await api(`/planner/goals/${id}`, { method: 'DELETE' });
    await load();
  };

  const generatePlan = async () => {
    setGenerating(true);
    try {
      await api('/planner/generate', {
        method: 'POST',
        body: JSON.stringify({ date, availableMinutes: 180 }),
      });
      await load();
    } finally {
      setGenerating(false);
    }
  };

  const completedCount = goals.filter((g) => g.completed).length;
  const totalPlanned = goals.reduce((a, g) => a + g.estimatedMinutes, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-cyan-400" /> Daily Study Planner
          </h1>
          <p className="text-sm text-zinc-400">
            {completedCount}/{goals.length} completed • {totalPlanned} min planned
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field px-3 py-1.5 text-xs"
          />
          <button
            onClick={generatePlan}
            disabled={generating}
            className="btn-primary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> {generating ? 'Generating...' : 'Auto-Plan 3h'}
          </button>
        </div>
      </div>

      {/* Add Goal Form */}
      <form onSubmit={addGoal} className="glass-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a study goal (e.g., Solve 3 Sliding Window problems)..."
          className="input-field md:col-span-5 px-3 py-2 text-sm"
        />
        <select value={subjectSlug} onChange={(e) => setSubjectSlug(e.target.value)} className="input-field md:col-span-3 px-3 py-2 text-xs">
          <option value="" className="bg-zinc-900">Any Subject</option>
          {subjects.map((s) => (
            <option key={s.slug} value={s.slug} className="bg-zinc-900">{s.shortName}</option>
          ))}
        </select>
        <input
          type="number"
          min={5}
          max={480}
          value={estimatedMinutes}
          onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
          className="input-field md:col-span-1 px-2 py-2 text-xs text-center"
          title="Estimated minutes"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')} className="input-field md:col-span-2 px-2 py-2 text-xs">
          <option value="high" className="bg-zinc-900">High</option>
          <option value="medium" className="bg-zinc-900">Medium</option>
          <option value="low" className="bg-zinc-900">Low</option>
        </select>
        <button type="submit" className="btn-primary md:col-span-1 rounded-lg flex items-center justify-center py-2">
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Goals List */}
      {loading ? (
        <LoadingScreen label="Loading daily goals..." />
      ) : (
        <div className="space-y-2.5">
          {goals.length === 0 ? (
            <div className="glass-card p-10 text-center text-sm text-zinc-400">
              No goals scheduled for {date}. Add a goal above or click <strong>Auto-Plan 3h</strong>.
            </div>
          ) : (
            goals.map((g) => (
              <div
                key={g._id}
                className={`glass-card p-4 flex items-center justify-between gap-3 ${g.completed ? 'opacity-70 border-emerald-500/20' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleGoal(g)}
                    className={`h-5 w-5 rounded shrink-0 flex items-center justify-center border ${
                      g.completed ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-white/20'
                    }`}
                  >
                    {g.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                  <div className="min-w-0">
                    <div className={`text-sm font-medium truncate ${g.completed ? 'line-through text-zinc-400' : ''}`}>
                      {g.title}
                    </div>
                    <div className="text-[11px] text-zinc-500 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {g.estimatedMinutes}m</span>
                      <span className="capitalize">• {g.priority} priority</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => deleteGoal(g._id)} className="text-zinc-500 hover:text-rose-400 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pending Incomplete from Previous Days */}
      {pendingOlder.length > 0 && (
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-sm font-semibold text-amber-300">Carry-Over Incomplete Goals</h2>
          <div className="space-y-2">
            {pendingOlder.map((g) => (
              <div key={g._id} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-medium text-zinc-200">{g.title}</div>
                  <div className="text-zinc-500">Originally scheduled: {g.date}</div>
                </div>
                <button
                  onClick={() => rescheduleToday(g)}
                  className="btn-ghost px-2.5 py-1 rounded text-xs inline-flex items-center gap-1 text-cyan-300"
                >
                  <RotateCcw className="w-3 h-3" /> Move to Today
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
