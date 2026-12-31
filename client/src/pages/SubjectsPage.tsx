import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, BookOpen, ArrowRight, X } from 'lucide-react';
import { api } from '../api/client';
import { SubjectSummary } from '../types';
import { LoadingScreen } from '../components/ui';

const CATEGORIES = [
  'All',
  'Programming Languages',
  'Web Development',
  'DSA & Problem Solving',
  'Core CS',
  'Artificial Intelligence',
  'Engineering & Cloud',
  'Career & Fundamentals',
  'Custom',
];

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState('Custom');
  const [newColor, setNewColor] = useState('#8b5cf6');

  const load = () => {
    setLoading(true);
    api<{ subjects: SubjectSummary[] }>('/subjects')
      .then((d) => setSubjects(d.subjects))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = subjects.filter((s) => {
    const matchCat = category === 'All' || s.category === category;
    const matchQ =
      !query.trim() ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.description.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/subjects', {
      method: 'POST',
      body: JSON.stringify({
        name: newName,
        description: newDesc,
        category: newCat,
        color: newColor,
      }),
    });
    setNewName('');
    setNewDesc('');
    setShowModal(false);
    load();
  };

  if (loading) return <LoadingScreen label="Loading all subjects..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Subjects ({subjects.length})</h1>
          <p className="text-sm text-zinc-400">Each subject tracks its syllabus, mastery, and completion independently.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Custom Subject
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter subjects..."
            className="input-field w-full pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                category === c
                  ? 'bg-violet-600/25 text-violet-200 border border-violet-500/40'
                  : 'bg-white/[0.03] text-zinc-400 border border-white/[0.06] hover:text-zinc-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Subject Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <Link
            key={s.slug}
            to={`/subjects/${s.slug}`}
            className="glass-card glass-card-hover p-5 flex flex-col justify-between gap-4 group"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center border border-white/10"
                  style={{ backgroundColor: `${s.color}20`, color: s.color }}
                >
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-zinc-400">
                  {s.category}
                </span>
              </div>
              <h3 className="font-semibold text-base group-hover:text-violet-300 transition-colors mb-1">
                {s.name}
              </h3>
              <p className="text-xs text-zinc-400 line-clamp-2">{s.description}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  {s.completedTopics}/{s.totalTopics} completed • {s.masteredTopics} mastered
                </span>
                <span className="font-bold" style={{ color: s.color }}>
                  {s.percentage}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${s.percentage}%`, backgroundColor: s.color }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                <span>{Math.round(s.estimatedRemainingMinutes / 60)}h remaining</span>
                <span className="inline-flex items-center gap-1 text-zinc-300 group-hover:translate-x-0.5 transition-transform">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Custom Subject Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Create Custom Subject</h2>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-zinc-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Subject Name (e.g., Rust Programming)"
                className="input-field w-full px-3 py-2 text-sm"
              />
              <textarea
                required
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short description..."
                rows={3}
                className="input-field w-full px-3 py-2 text-sm"
              />
              <div className="flex gap-3">
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="input-field flex-1 px-3 py-2 text-sm"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c} className="bg-zinc-900">
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="h-10 w-12 rounded-lg bg-transparent border border-white/10 cursor-pointer"
                />
              </div>
              <button type="submit" className="btn-primary w-full py-2 rounded-lg text-sm font-semibold">
                Create Subject
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
