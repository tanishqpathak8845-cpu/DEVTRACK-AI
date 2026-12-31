import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Check, Clock } from 'lucide-react';
import { api } from '../api/client';
import { SubjectSummary, Topic } from '../types';
import { DifficultyBadge, LoadingScreen, StatusBadge } from '../components/ui';

export default function CompleteSyllabusPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ subjects: SubjectSummary[] }>('/subjects').then((d) => setSubjects(d.subjects));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (subject) params.set('subject', subject);
    if (difficulty) params.set('difficulty', difficulty);
    if (status) params.set('status', status);
    params.set('limit', '120');

    api<{ topics: Topic[] }>(`/topics?${params.toString()}`)
      .then((d) => setTopics(d.topics))
      .finally(() => setLoading(false));
  }, [q, subject, difficulty, status]);

  const toggleComplete = async (topic: Topic) => {
    await api(`/progress/topic/${topic._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: !topic.progress.completed }),
    });
    setTopics((prev) =>
      prev.map((t) =>
        t._id === topic._id
          ? {
              ...t,
              progress: {
                ...t.progress,
                completed: !t.progress.completed,
                status: !t.progress.completed ? 'completed' : 'learning',
              },
            }
          : t
      )
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Complete Syllabus Explorer</h1>
        <p className="text-sm text-zinc-400">Search, filter, and check off topics across the entire engineering curriculum.</p>
      </div>

      <div className="glass-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Search topics or subtopics..."
            className="input-field w-full pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field px-3 py-2 text-sm">
          <option value="" className="bg-zinc-900">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.slug} value={s.slug} className="bg-zinc-900">{s.name}</option>
          ))}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field px-3 py-2 text-sm">
          <option value="" className="bg-zinc-900">All Difficulties</option>
          <option value="beginner" className="bg-zinc-900">Beginner</option>
          <option value="intermediate" className="bg-zinc-900">Intermediate</option>
          <option value="advanced" className="bg-zinc-900">Advanced</option>
          <option value="industry" className="bg-zinc-900">Industry</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field px-3 py-2 text-sm">
          <option value="" className="bg-zinc-900">All Statuses</option>
          <option value="not_started" className="bg-zinc-900">Not Started</option>
          <option value="learning" className="bg-zinc-900">Learning</option>
          <option value="completed" className="bg-zinc-900">Completed</option>
          <option value="needs_revision" className="bg-zinc-900">Needs Revision</option>
          <option value="mastered" className="bg-zinc-900">Mastered</option>
        </select>
      </div>

      {loading ? (
        <LoadingScreen label="Searching syllabus..." />
      ) : (
        <div className="space-y-2">
          <div className="text-xs text-zinc-500 px-1">Showing {topics.length} matching topics</div>
          {topics.map((t) => (
            <div key={t._id} className="glass-card p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => toggleComplete(t)}
                  className={`h-5 w-5 rounded shrink-0 flex items-center justify-center border ${
                    t.progress.completed
                      ? 'bg-emerald-500 border-emerald-400 text-white'
                      : 'border-white/20 hover:border-emerald-400/70'
                  }`}
                >
                  {t.progress.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/topics/${t._id}`} className="text-sm font-semibold hover:text-violet-300 truncate">
                      {t.title}
                    </Link>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                      style={{ backgroundColor: `${t.subjectColor || '#8b5cf6'}22`, color: t.subjectColor || '#a78bfa' }}
                    >
                      {t.subjectShortName}
                    </span>
                    <DifficultyBadge difficulty={t.difficulty} />
                    <StatusBadge status={t.progress.status} />
                  </div>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{t.description}</p>
                </div>
              </div>
              <span className="text-[11px] text-zinc-500 inline-flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3" /> {t.estimatedMinutes}m
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
