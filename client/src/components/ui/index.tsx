import React from 'react';
import { Difficulty, TopicStatus } from '../../types';

export function ProgressRing({
  percentage,
  size = 120,
  stroke = 9,
  color = '#8b5cf6',
  label,
}: {
  percentage: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold tracking-tight">{clamped}%</span>
        {label && <span className="text-[11px] text-zinc-400">{label}</span>}
      </div>
    </div>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty | 'easy' | 'medium' | 'hard' }) {
  const styles: Record<string, string> = {
    beginner: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
    easy: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
    intermediate: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
    medium: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
    advanced: 'bg-purple-500/12 text-purple-400 border-purple-500/25',
    hard: 'bg-rose-500/12 text-rose-400 border-rose-500/25',
    industry: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/25',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize ${styles[difficulty] || styles.beginner}`}>
      {difficulty}
    </span>
  );
}

export function StatusBadge({ status }: { status: TopicStatus }) {
  const meta: Record<TopicStatus, { label: string; cls: string }> = {
    not_started: { label: 'Not Started', cls: 'bg-zinc-500/12 text-zinc-400 border-zinc-500/20' },
    learning: { label: 'Learning', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
    completed: { label: 'Completed', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    needs_revision: { label: 'Needs Revision', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    mastered: { label: 'Mastered', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  };
  const m = meta[status] || meta.not_started;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${m.cls}`}>
      {m.label}
    </span>
  );
}

export function LoadingScreen({ label = 'Loading DEVTRACK AI...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <div className="h-9 w-9 rounded-full border-2 border-purple-500/30 border-t-purple-400 animate-spin" />
      <p className="text-sm text-zinc-400">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass-card p-10 flex flex-col items-center justify-center text-center gap-3">
      <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
        {icon}
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm text-zinc-400 max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = 'text-purple-400',
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="glass-card glass-card-hover p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-400">{label}</span>
        <span className={accent}>{icon}</span>
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      {sub && <span className="text-xs text-zinc-500">{sub}</span>}
    </div>
  );
}
