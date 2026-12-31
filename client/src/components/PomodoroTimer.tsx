import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Check } from 'lucide-react';
import { api } from '../api/client';

export function PomodoroTimer({ onClose }: { onClose?: () => void }) {
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const logSession = async () => {
    const elapsedMin = Math.max(1, Math.round((minutes * 60 - secondsLeft) / 60) || minutes);
    try {
      await api('/planner/sessions', {
        method: 'POST',
        body: JSON.stringify({ durationMinutes: elapsedMin, mode: 'pomodoro', notes: 'Pomodoro focus block' }),
      });
      setSavedMsg(`Logged ${elapsedMin}m!`);
      setTimeout(() => setSavedMsg(''), 2500);
    } catch {
      setSavedMsg('Failed to log');
    }
  };

  return (
    <div className="glass-card p-4 w-64 shadow-2xl">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">Focus Timer</span>
        {onClose && (
          <button onClick={onClose} className="text-xs text-zinc-400 hover:text-zinc-200">
            Hide
          </button>
        )}
      </div>
      <div className="text-center font-mono text-4xl font-bold tracking-tight py-2 gradient-text">
        {mm}:{ss}
      </div>
      <div className="flex items-center justify-center gap-1.5 mb-3">
        {[15, 25, 45, 60].map((m) => (
          <button
            key={m}
            onClick={() => {
              setRunning(false);
              setMinutes(m);
              setSecondsLeft(m * 60);
            }}
            className={`px-2 py-0.5 rounded text-xs ${
              minutes === m ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40' : 'bg-white/5 text-zinc-400'
            }`}
          >
            {m}m
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setRunning((r) => !r)}
          className="btn-primary flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={() => {
            setRunning(false);
            setSecondsLeft(minutes * 60);
          }}
          className="btn-ghost p-1.5 rounded-lg"
          title="Reset"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button onClick={logSession} className="btn-ghost p-1.5 rounded-lg text-emerald-400" title="Log session">
          <Check className="w-3.5 h-3.5" />
        </button>
      </div>
      {savedMsg && <p className="text-center text-xs text-emerald-400 mt-2">{savedMsg}</p>}
    </div>
  );
}
