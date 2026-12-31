import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  GitBranch,
  Brain,
  ClipboardCheck,
  RefreshCw,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: BookOpen, title: '46+ Independent Subjects', desc: 'From C, C++, Python & full-stack web to OS, DBMS, Networks, Cloud, System Design & AI.' },
  { icon: GitBranch, title: 'Complete 68-Topic DSA Roadmap', desc: 'Easy/Medium/Hard problems, interview patterns, and separate completion vs. mastery tracking.' },
  { icon: Brain, title: 'Real AI Learning Mentor', desc: 'Connected directly to your saved progress via Gemini or OpenAI-compatible APIs — zero fake claims.' },
  { icon: ClipboardCheck, title: 'Tests & Quiz Engine', desc: 'Timed topic-wise MCQs with explanations, weak-concept detection, and score history.' },
  { icon: RefreshCw, title: 'Spaced Repetition', desc: 'Automatic Day 1, 3, 7, 14, and 30 revision scheduling adapted by your quiz recall.' },
  { icon: BarChart3, title: 'Live Analytics & Gamification', desc: 'Interactive Recharts insights, streaks, XP, levels, badges, and daily study planning.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-16 px-6 lg:px-12 flex items-center justify-between border-b border-white/[0.06] backdrop-blur-xl sticky top-0 z-30 bg-[#09090d]/70">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tight text-sm">DEVTRACK AI</span>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <Link to="/dashboard" className="btn-primary px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5">
              Open Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost px-4 py-1.5 rounded-lg text-sm font-medium">
                Log in
              </Link>
              <Link to="/signup" className="btn-primary px-4 py-1.5 rounded-lg text-sm font-medium">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/12 border border-violet-500/25 text-violet-300 text-xs font-medium mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Your Personal AI Full-Stack Engineering Mentor
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6"
          >
            Master Software Engineering
            <br />
            with <span className="gradient-text">DEVTRACK AI</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Track every subject, programming language, topic, subtopic, revision, quiz, and daily goal in one persistent database-backed workspace — guided by an AI mentor that knows your actual progress.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link to={user ? '/dashboard' : '/signup'} className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
              {user ? 'Go to Dashboard' : 'Start Tracking Free'} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-ghost px-6 py-3 rounded-xl text-sm font-semibold">
              Sign in to Existing Account
            </Link>
          </motion.div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> MongoDB Persistent Storage</span>
            <span className="inline-flex items-center gap-1.5"><Layers className="w-4 h-4 text-cyan-400" /> Full Industry Syllabus</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-purple-400" /> Gemini & OpenAI Compatible</span>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i }}
                className="glass-card glass-card-hover p-6"
              >
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-violet-500/25 flex items-center justify-center text-violet-300 mb-4">
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base mb-1.5">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-zinc-500">
        DEVTRACK AI — Built for aspiring AI Full-Stack Developers & Software Engineers.
      </footer>
    </div>
  );
}
