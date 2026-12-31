import { useEffect, useState } from 'react';
import { Trophy, Lock, Flame, Zap } from 'lucide-react';
import { api } from '../api/client';
import { BadgeItem } from '../types';
import { LoadingScreen } from '../components/ui';

export default function AchievementsPage() {
  const [data, setData] = useState<{
    xp: number;
    level: number;
    currentXp: number;
    nextLevelXp: number;
    progressPct: number;
    streak: number;
    longestStreak: number;
    unlockedCount: number;
    totalCount: number;
    badges: BadgeItem[];
  } | null>(null);

  useEffect(() => {
    api<typeof data>('/achievements').then(setData);
  }, []);

  if (!data) return <LoadingScreen label="Loading achievements..." />;

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" /> Achievements & Level
          </h1>
          <p className="text-sm text-zinc-400">
            {data.unlockedCount} / {data.totalCount} badges unlocked — earned purely from real study milestones.
          </p>
          <div className="pt-2 max-w-md space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-purple-300">Level {data.level}</span>
              <span className="text-zinc-400">{data.currentXp} / {data.nextLevelXp} XP to next level</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400"
                style={{ width: `${data.progressPct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <Zap className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
            <div className="text-xl font-bold">{data.xp}</div>
            <div className="text-[11px] text-zinc-400">Total XP</div>
          </div>
          <div className="text-center px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
            <Flame className="w-5 h-5 text-amber-400 mx-auto mb-1" />
            <div className="text-xl font-bold">{data.streak}d</div>
            <div className="text-[11px] text-zinc-400">Best {data.longestStreak}d</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.badges.map((b) => (
          <div
            key={b.code}
            className={`glass-card p-5 flex flex-col justify-between gap-3 ${
              b.unlocked ? 'border-amber-500/35 bg-amber-500/[0.03]' : 'opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${b.unlocked ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-zinc-500'}`}>
                {b.unlocked ? <Trophy className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-zinc-400">{b.category}</span>
            </div>
            <div>
              <h3 className="font-semibold text-sm">{b.title}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{b.description}</p>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-emerald-400 font-medium">+{b.xpReward} XP</span>
              <span className="text-zinc-500">
                {b.unlocked && b.unlockedAt ? new Date(b.unlockedAt).toLocaleDateString() : 'Locked'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
