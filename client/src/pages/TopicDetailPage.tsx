import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Crown,
  Clock,
  Save,
  Code2,
  Lightbulb,
  HelpCircle,
  ClipboardCheck,
  FolderGit2,
} from 'lucide-react';
import { api } from '../api/client';
import { Topic, TopicStatus } from '../types';
import { DifficultyBadge, LoadingScreen, StatusBadge } from '../components/ui';

export default function TopicDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!id) return;
    api<{ topic: Topic }>(`/topics/${id}`).then((d) => {
      setTopic(d.topic);
      setNotes(d.topic.progress?.notes || '');
    });
  }, [id]);

  if (!topic) return <LoadingScreen label="Loading topic details..." />;

  const patch = async (body: Record<string, unknown>) => {
    const res = await api<{ progress: Topic['progress'] }>(`/progress/topic/${topic._id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    setTopic((prev) => (prev ? { ...prev, progress: res.progress } : prev));
  };

  const toggleSubtopic = async (sub: string) => {
    const current = topic.progress.completedSubtopics || [];
    const next = current.includes(sub) ? current.filter((x) => x !== sub) : [...current, sub];
    await patch({ completedSubtopics: next });
  };

  const saveNotes = async () => {
    setSaving(true);
    try {
      await patch({ notes });
      setSavedMsg('Saved!');
      setTimeout(() => setSavedMsg(''), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/subjects/${topic.subjectSlug}`}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {topic.subjectName || topic.subjectSlug}
        </Link>
        <Link
          to={`/quizzes?subject=${topic.subjectSlug}&topicId=${topic._id}`}
          className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
        >
          <ClipboardCheck className="w-3.5 h-3.5 text-cyan-400" /> Take Topic Quiz
        </Link>
      </div>

      {/* Main Header */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-medium px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${topic.subjectColor || '#8b5cf6'}22`, color: topic.subjectColor || '#c4b5fd' }}
          >
            {topic.subjectName || topic.subjectSlug}
          </span>
          <DifficultyBadge difficulty={topic.difficulty} />
          <StatusBadge status={topic.progress.status} />
          <span className="text-xs text-zinc-400 inline-flex items-center gap-1 ml-auto">
            <Clock className="w-3.5 h-3.5" /> Est. {topic.estimatedMinutes} min
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{topic.title}</h1>
        <p className="text-sm text-zinc-300 leading-relaxed">{topic.description}</p>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            onClick={() => patch({ completed: !topic.progress.completed })}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              topic.progress.completed
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'btn-primary'
            }`}
          >
            <Check className="w-4 h-4" />
            {topic.progress.completed ? 'Completed (Undo)' : 'Mark Completed'}
          </button>
          <button
            onClick={() => patch({ mastered: !topic.progress.mastered })}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              topic.progress.mastered
                ? 'bg-purple-500/20 border-purple-400/50 text-purple-300'
                : 'btn-ghost'
            }`}
          >
            <Crown className="w-4 h-4" />
            {topic.progress.mastered ? 'Mastered' : 'Mark as Mastered'}
          </button>
          <select
            value={topic.progress.status}
            onChange={(e) => patch({ status: e.target.value as TopicStatus })}
            className="input-field px-3 py-2 text-xs"
          >
            <option value="not_started" className="bg-zinc-900">Not Started</option>
            <option value="learning" className="bg-zinc-900">Learning</option>
            <option value="completed" className="bg-zinc-900">Completed</option>
            <option value="needs_revision" className="bg-zinc-900">Needs Revision</option>
            <option value="mastered" className="bg-zinc-900">Mastered</option>
          </select>
        </div>
      </div>

      {/* Subtopics Checklist */}
      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">Subtopics Checklist</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {topic.subtopics.map((sub) => {
            const done = (topic.progress.completedSubtopics || []).includes(sub);
            return (
              <button
                key={sub}
                onClick={() => toggleSubtopic(sub)}
                className={`p-3 rounded-lg border text-left text-xs flex items-center gap-2.5 transition-colors ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : 'bg-white/[0.02] border-white/[0.07] text-zinc-300 hover:border-white/20'
                }`}
              >
                <div className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 ${done ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-white/20'}`}>
                  {done && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span className={done ? 'line-through opacity-80' : ''}>{sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Practice Problems (if any) */}
      {topic.practiceProblems?.length > 0 && (
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Code2 className="w-4 h-4 text-cyan-400" /> Practice Problems
          </h2>
          <div className="space-y-2">
            {topic.practiceProblems.map((p) => (
              <div key={p.title} className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-medium text-zinc-100">{p.title}</span>
                  {p.pattern && <span className="text-zinc-500 ml-2">• {p.pattern}</span>}
                </div>
                <DifficultyBadge difficulty={p.difficulty} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exercises, Projects, Interview Questions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-amber-400" /> Practical Exercises
          </h3>
          <ul className="space-y-2 text-xs text-zinc-400 list-disc pl-4">
            {topic.practicalExercises.map((ex) => (
              <li key={ex}>{ex}</li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-5 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <FolderGit2 className="w-4 h-4 text-violet-400" /> Suggested Projects
          </h3>
          <ul className="space-y-2 text-xs text-zinc-400 list-disc pl-4">
            {topic.suggestedProjects.map((pr) => (
              <li key={pr}>{pr}</li>
            ))}
          </ul>
        </div>
        <div className="glass-card p-5 space-y-2.5">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-cyan-400" /> Interview Questions
          </h3>
          <ul className="space-y-2 text-xs text-zinc-400 list-disc pl-4">
            {topic.interviewQuestions.map((iq) => (
              <li key={iq}>{iq}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Personal Notes */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Personal Notes</h2>
          <div className="flex items-center gap-2">
            {savedMsg && <span className="text-xs text-emerald-400">{savedMsg}</span>}
            <button onClick={saveNotes} disabled={saving} className="btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={6}
          placeholder="Write key takeaways, edge cases, code snippets, or mistakes to avoid..."
          className="input-field w-full p-3 text-sm font-mono"
        />
      </div>
    </div>
  );
}
