import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardCheck, Play, CheckCircle2, XCircle, Clock, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { QuizAttempt, QuizQuestion, SubjectSummary } from '../types';
import { DifficultyBadge } from '../components/ui';

interface GeneratedQuiz {
  subjectSlug: string;
  subjectName: string;
  topicId: string | null;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  source: 'ai' | 'curated';
  questions: QuizQuestion[];
}

export default function QuizzesPage() {
  const [searchParams] = useSearchParams();
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [subjectSlug, setSubjectSlug] = useState(searchParams.get('subject') || 'dsa');
  const topicId = searchParams.get('topicId') || undefined;
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [count, setCount] = useState(5);
  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizAttempt | null>(null);
  const [history, setHistory] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [elapsed, setElapsed] = useState(0);

  const loadHistory = () => {
    api<{ attempts: QuizAttempt[] }>('/quizzes/history').then((d) => setHistory(d.attempts));
  };

  useEffect(() => {
    api<{ subjects: SubjectSummary[] }>('/subjects').then((d) => setSubjects(d.subjects));
    loadHistory();
  }, []);

  useEffect(() => {
    if (!quiz || result) return;
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [quiz, result, startedAt]);

  const startQuiz = async () => {
    setLoading(true);
    setResult(null);
    try {
      const data = await api<GeneratedQuiz>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify({ subjectSlug, topicId, difficulty, count }),
      });
      setQuiz(data);
      setAnswers(new Array(data.questions.length).fill(-1));
      setStartedAt(Date.now());
      setElapsed(0);
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = async () => {
    if (!quiz) return;
    const res = await api<{ attempt: QuizAttempt }>('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify({
        subjectSlug: quiz.subjectSlug,
        topicId: quiz.topicId,
        title: quiz.title,
        difficulty: quiz.difficulty,
        source: quiz.source,
        questions: quiz.questions,
        userAnswers: answers,
        durationSeconds: elapsed,
      }),
    });
    setResult(res.attempt);
    loadHistory();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-violet-400" /> Tests & Quizzes
        </h1>
        <p className="text-sm text-zinc-400">
          Passing a quiz boosts XP & adjusts revisions, but never falsely marks a topic completed.
        </p>
      </div>

      {/* Config Panel */}
      {!quiz && (
        <div className="glass-card p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs text-zinc-400 mb-1.5">Subject</label>
            <select value={subjectSlug} onChange={(e) => setSubjectSlug(e.target.value)} className="input-field w-full px-3 py-2 text-sm">
              {subjects.map((s) => (
                <option key={s.slug} value={s.slug} className="bg-zinc-900">{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')} className="input-field w-full px-3 py-2 text-sm">
              <option value="easy" className="bg-zinc-900">Easy</option>
              <option value="medium" className="bg-zinc-900">Medium</option>
              <option value="hard" className="bg-zinc-900">Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Questions</label>
            <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="input-field w-full px-3 py-2 text-sm">
              {[3, 5, 8, 10].map((n) => (
                <option key={n} value={n} className="bg-zinc-900">{n} MCQs</option>
              ))}
            </select>
          </div>
          <button
            onClick={startQuiz}
            disabled={loading}
            className="btn-primary sm:col-span-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" /> {loading ? 'Generating Quiz...' : 'Start Timed Assessment'}
          </button>
        </div>
      )}

      {/* Active Quiz */}
      {quiz && !result && (
        <div className="space-y-4">
          <div className="glass-card p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm flex items-center gap-2">
                {quiz.title}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {quiz.source === 'ai' ? 'AI Generated' : 'Curated Bank'}
                </span>
              </div>
              <div className="text-xs text-zinc-400">Difficulty: {quiz.difficulty}</div>
            </div>
            <div className="font-mono text-sm text-cyan-300 flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
            </div>
          </div>

          {quiz.questions.map((q, qi) => (
            <div key={qi} className="glass-card p-5 space-y-3">
              <div className="text-sm font-medium">
                <span className="text-violet-400 mr-2">Q{qi + 1}.</span>
                {q.question}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => setAnswers((prev) => prev.map((a, idx) => (idx === qi ? oi : a)))}
                    className={`p-3 rounded-lg text-left text-xs border transition-colors ${
                      answers[qi] === oi
                        ? 'bg-violet-600/25 border-violet-400/60 text-white'
                        : 'bg-white/[0.02] border-white/[0.08] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between gap-3">
            <button onClick={() => setQuiz(null)} className="btn-ghost px-4 py-2 rounded-lg text-xs">
              Cancel
            </button>
            <button onClick={submitQuiz} className="btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold">
              Submit & Evaluate
            </button>
          </div>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-4">
          <div className="glass-card p-6 text-center space-y-2">
            <div className="text-4xl font-extrabold gradient-text">{result.percentage}%</div>
            <div className="text-sm font-semibold">
              Scored {result.score} / {result.totalQuestions} in {result.durationSeconds}s
            </div>
            {result.weakConcepts.length > 0 && (
              <p className="text-xs text-amber-300">
                Concepts to revise: {result.weakConcepts.join(', ')}
              </p>
            )}
            <button onClick={() => { setQuiz(null); setResult(null); }} className="btn-primary px-5 py-2 rounded-lg text-xs font-semibold mt-2">
              Take Another Quiz
            </button>
          </div>

          {result.questions.map((q, qi) => {
            const correct = result.userAnswers[qi] === q.correctIndex;
            return (
              <div key={qi} className={`glass-card p-4 border ${correct ? 'border-emerald-500/30' : 'border-rose-500/30'} space-y-1.5`}>
                <div className="flex items-start gap-2 text-sm font-medium">
                  {correct ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />}
                  <span>{q.question}</span>
                </div>
                <div className="text-xs text-emerald-300 pl-6">Correct answer: {q.options[q.correctIndex]}</div>
                {q.explanation && <div className="text-xs text-zinc-400 pl-6">{q.explanation}</div>}
              </div>
            );
          })}
        </div>
      )}

      {/* History */}
      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">Score History</h2>
        {history.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">No quiz attempts yet.</p>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {history.map((h) => (
              <div key={h._id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                <div>
                  <div className="font-medium text-zinc-200">{h.title}</div>
                  <div className="text-zinc-500 flex items-center gap-2 mt-0.5">
                    <DifficultyBadge difficulty={h.difficulty} />
                    <span>{new Date(h.createdAt).toLocaleDateString()}</span>
                    {h.weakConcepts.length > 0 && <span className="text-amber-400">Weak: {h.weakConcepts.slice(0, 2).join(', ')}</span>}
                  </div>
                </div>
                <span className={`font-bold text-sm ${h.percentage >= 75 ? 'text-emerald-400' : h.percentage >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {h.percentage}% ({h.score}/{h.totalQuestions})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
