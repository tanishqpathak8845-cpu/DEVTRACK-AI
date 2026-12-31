import React, { useEffect, useState } from 'react';
import { Settings, Download, Upload, Save, Database, Sparkles } from 'lucide-react';
import { api, getStoredToken } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AiStatus } from '../types';

export default function SettingsPage() {
  const { refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [dailyGoalHours, setDailyGoalHours] = useState(3);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; state: string; name: string | null } | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api<{ user: { name: string; targetRole: string; dailyGoalHours: number }; aiStatus: AiStatus; dbStatus: { connected: boolean; state: string; name: string | null } }>('/settings').then((d) => {
      setName(d.user.name);
      setTargetRole(d.user.targetRole);
      setDailyGoalHours(d.user.dailyGoalHours);
      setAiStatus(d.aiStatus);
      setDbStatus(d.dbStatus);
    });
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await api('/settings', {
      method: 'PATCH',
      body: JSON.stringify({ name, targetRole, dailyGoalHours, theme }),
    });
    await refreshUser();
    setMsg('Settings saved!');
    setTimeout(() => setMsg(''), 2500);
  };

  const exportBackup = async () => {
    const token = getStoredToken();
    const res = await fetch('/api/settings/export', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devtrack-ai-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const json = JSON.parse(text);
    const res = await api<{ imported: number }>('/settings/import', {
      method: 'POST',
      body: JSON.stringify(json),
    });
    setMsg(`Imported ${res.imported} topic progress records!`);
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-zinc-300" /> Settings
        </h1>
        <p className="text-sm text-zinc-400">Manage profile preferences, system status, and data backups.</p>
      </div>

      {/* Connection Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card p-4 flex items-center gap-3">
          <Database className={`w-5 h-5 ${dbStatus?.connected ? 'text-emerald-400' : 'text-rose-400'}`} />
          <div>
            <div className="text-xs font-semibold">MongoDB Database</div>
            <div className="text-[11px] text-zinc-400 capitalize">
              {dbStatus?.state || 'checking...'} {dbStatus?.name ? `(${dbStatus.name})` : ''}
            </div>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-3">
          <Sparkles className={`w-5 h-5 ${aiStatus?.configured ? 'text-emerald-400' : 'text-amber-400'}`} />
          <div>
            <div className="text-xs font-semibold">AI Mentor API</div>
            <div className="text-[11px] text-zinc-400">
              {aiStatus?.configured ? `${aiStatus.provider} (${aiStatus.model})` : 'Offline fallback (configure server/.env)'}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={saveProfile} className="glass-card p-6 space-y-4">
        <h2 className="text-sm font-semibold">Profile & Goals</h2>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Display Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-field w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Target Role</label>
          <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-field w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Daily Study Target: {dailyGoalHours} hrs</label>
          <input
            type="range"
            min={0.5}
            max={12}
            step={0.5}
            value={dailyGoalHours}
            onChange={(e) => setDailyGoalHours(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Theme</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTheme('dark')} className={`px-3 py-1.5 rounded-lg text-xs border ${theme === 'dark' ? 'bg-violet-600/25 border-violet-400/50 text-white' : 'btn-ghost'}`}>
              Dark Mode
            </button>
            <button type="button" onClick={() => setTheme('light')} className={`px-3 py-1.5 rounded-lg text-xs border ${theme === 'light' ? 'bg-violet-600/25 border-violet-400/50 text-white' : 'btn-ghost'}`}>
              Light Mode
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button type="submit" className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            <Save className="w-3.5 h-3.5" /> Save Changes
          </button>
          {msg && <span className="text-xs text-emerald-400">{msg}</span>}
        </div>
      </form>

      {/* Backup & Restore */}
      <div className="glass-card p-6 space-y-3">
        <h2 className="text-sm font-semibold">Backup & Restore</h2>
        <p className="text-xs text-zinc-400">Export your progress, goals, and notes as JSON or restore from a previous backup.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={exportBackup} className="btn-ghost px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>
          <label className="btn-ghost px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import JSON Backup
            <input type="file" accept="application/json" onChange={importBackup} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
