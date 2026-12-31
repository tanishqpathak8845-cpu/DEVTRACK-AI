import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Plus,
  Crown,
  Trash2,
  X,
  ClipboardCheck,
  Clock,
} from 'lucide-react';
import { api } from '../api/client';
import { SubjectSummary, Topic, TopicStatus } from '../types';
import { DifficultyBadge, LoadingScreen, ProgressRing, StatusBadge } from '../components/ui';

export default function SubjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [subject, setSubject] = useState<SubjectSummary | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDiff, setFilterDiff] = useState<string>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSubs, setNewSubs] = useState('');
  const [newDiff, setNewDiff] = useState<'beginner' | 'intermediate' | 'advanced' | 'industry'>('intermediate');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    if (!slug) return;
    const data = await api<{ subject: SubjectSummary; topics: Topic[] }>(`/subjects/${slug}`);
    setSubject(data.subject);
    setTopics(data.topics);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const toggleComplete = async (topic: Topic) => {
    const next = !topic.progress.completed;
    const res = await api<{ xpEarned: number }>(`/progress/topic/${topic._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: next }),
    });
    if (next) showToast(`Completed "${topic.title}"${res.xpEarned ? ` (+${res.xpEarned} XP)` : ''}`);
    await load();
  };

  const updateStatus = async (topic: Topic, status: TopicStatus) => {
    await api(`/progress/topic/${topic._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const toggleMastery = async (topic: Topic) => {
    const next = !topic.progress.mastered;
    await api(`/progress/topic/${topic._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ mastered: next }),
    });
    showToast(next ? `Mastered "${topic.title}" (+40 XP)!` : 'Mastery removed');
    await load();
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    await api('/topics', {
      method: 'POST',
      body: JSON.stringify({
        subjectSlug: slug,
        title: newTitle,
        description: newDesc || 'Custom topic',
        subtopics: newSubs.split(',').map((s) => s.trim()).filter(Boolean),
        difficulty: newDiff,
      }),
    });
    setNewTitle('');
    setNewDesc('');
    setNewSubs('');
    setShowAdd(false);
    await load();
  };

  const handleDeleteCustomTopic = async (id: string) => {
    await api(`/topics/${id}`, { method: 'DELETE' });
    await load();
  };

  if (loading || !subject) return <LoadingScreen label="Loading subject syllabus..." />;

  const visibleTopics = topics.filter((t) => {
    if (filterStatus !== 'all' && t.progress.status !== filterStatus) return false;
    if (filterDiff !== 'all' && t.difficulty !== filterDiff) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-medium backdrop-blur-xl shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Link to="/subjects" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100">
          <ArrowLeft className="w-4 h-4" /> Back to Subjects
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/quizzes?subject=${subject.slug}`)}
            className="btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-cyan-400" /> Take Quiz
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Topic
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
            {subject.category}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{subject.name}</h1>
          <p className="text-sm text-zinc-400 max-w-2xl">{subject.description}</p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs">
            <span className="text-zinc-300"><strong>{subject.completedTopics}</strong> / {subject.totalTopics} Completed</span>
            <span className="text-purple-300"><strong>{subject.masteredTopics}</strong> Mastered ({subject.masteryPercentage}%)</span>
            <span className="text-zinc-400"><strong>{subject.remainingTopics}</strong> Remaining</span>
          </div>
        </div>
        <ProgressRing percentage={subject.percentage} size={116} stroke={9} color={subject.color} label="Done" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="input-field px-3 py-1.5 text-xs"
        >
          <option value="all" className="bg-zinc-900">All Statuses</option>
          <option value="not_started" className="bg-zinc-900">Not Started</option>
          <option value="learning" className="bg-zinc-900">Learning</option>
          <option value="completed" className="bg-zinc-900">Completed</option>
          <option value="needs_revision" className="bg-zinc-900">Needs Revision</option>
          <option value="mastered" className="bg-zinc-900">Mastered</option>
        </select>
        <select
          value={filterDiff}
          onChange={(e) => setFilterDiff(e.target.value)}
          className="input-field px-3 py-1.5 text-xs"
        >
          <option value="all" className="bg-zinc-900">All Difficulties</option>
          <option value="beginner" className="bg-zinc-900">Beginner</option>
          <option value="intermediate" className="bg-zinc-900">Intermediate</option>
          <option value="advanced" className="bg-zinc-900">Advanced</option>
          <option value="industry" className="bg-zinc-900">Industry</option>
        </select>
        <span className="text-xs text-zinc-500 ml-auto">Showing {visibleTopics.length} topics</span>
      </div>

      {/* Topics List */}
      <div className="space-y-2.5">
        {visibleTopics.map((t, idx) => (
          <div
            key={t._id}
            className={`glass-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
              t.progress.completed ? 'border-emerald-500/25 bg-emerald-500/[0.025]' : ''
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <button
                onClick={() => toggleComplete(t)}
                title={t.progress.completed ? 'Undo completion' : 'Mark completed'}
                className={`mt-0.5 h-6 w-6 rounded-lg shrink-0 flex items-center justify-center border transition-all ${
                  t.progress.completed
                    ? 'bg-emerald-500 border-emerald-400 text-white shadow-md shadow-emerald-500/30'
                    : 'border-white/20 hover:border-emerald-400/70 bg-white/[0.03]'
                }`}
              >
                {t.progress.completed && <Check className="w-4 h-4 stroke-[3]" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Link
                    to={`/topics/${t._id}`}
                    className={`font-semibold text-sm hover:text-violet-300 transition-colors ${
                      t.progress.completed ? 'text-zinc-200' : 'text-white'
                    }`}
                  >
                    {t.order || idx + 1}. {t.title}
                  </Link>
                  <DifficultyBadge difficulty={t.difficulty} />
                  <StatusBadge status={t.progress.status} />
                  {t.isCustom && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">Custom</span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mb-2">{t.description}</p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {t.estimatedMinutes}m
                  </span>
                  <span>• {t.subtopics.length} subtopics</span>
                  {t.practiceProblems?.length > 0 && (
                    <span className="text-cyan-400">• {t.practiceProblems.length} practice problems</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 pl-9 lg:pl-0">
              <select
                value={t.progress.status}
                onChange={(e) => updateStatus(t, e.target.value as TopicStatus)}
                className="input-field px-2.5 py-1.5 text-xs"
              >
                <option value="not_started" className="bg-zinc-900">Not Started</option>
                <option value="learning" className="bg-zinc-900">Learning</option>
                <option value="completed" className="bg-zinc-900">Completed</option>
                <option value="needs_revision" className="bg-zinc-900">Needs Revision</option>
                <option value="mastered" className="bg-zinc-900">Mastered</option>
              </select>
              <button
                onClick={() => toggleMastery(t)}
                title={t.progress.mastered ? 'Unmark Mastered' : 'Mark as Mastered (separate from Completed)'}
                className={`p-1.5 rounded-lg border transition-colors ${
                  t.progress.mastered
                    ? 'bg-purple-500/20 border-purple-400/50 text-purple-300'
                    : 'bg-white/[0.03] border-white/10 text-zinc-500 hover:text-purple-300'
                }`}
              >
                <Crown className="w-4 h-4" />
              </button>
              {t.isCustom && (
                <button
                  onClick={() => handleDeleteCustomTopic(t._id)}
                  className="p-1.5 rounded-lg border border-white/10 text-zinc-500 hover:text-rose-400"
                  title="Delete custom topic"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Topic Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Add Custom Topic to {subject.shortName}</h2>
              <button onClick={() => setShowAdd(false)} className="text-zinc-400 hover:text-zinc-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddTopic} className="space-y-3">
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Topic title"
                className="input-field w-full px-3 py-2 text-sm"
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short description..."
                rows={2}
                className="input-field w-full px-3 py-2 text-sm"
              />
              <input
                value={newSubs}
                onChange={(e) => setNewSubs(e.target.value)}
                placeholder="Subtopics (comma separated)"
                className="input-field w-full px-3 py-2 text-sm"
              />
              <select
                value={newDiff}
                onChange={(e) => setNewDiff(e.target.value as 'beginner' | 'intermediate' | 'advanced' | 'industry')}
                className="input-field w-full px-3 py-2 text-sm"
              >
                <option value="beginner" className="bg-zinc-900">Beginner</option>
                <option value="intermediate" className="bg-zinc-900">Intermediate</option>
                <option value="advanced" className="bg-zinc-900">Advanced</option>
                <option value="industry" className="bg-zinc-900">Industry</option>
              </select>
              <button type="submit" className="btn-primary w-full py-2 rounded-lg text-sm font-semibold">
                Add Topic
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
