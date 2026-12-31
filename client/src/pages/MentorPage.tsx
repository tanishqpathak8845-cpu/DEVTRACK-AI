import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Send, Trash2, Bot, User as UserIcon } from 'lucide-react';
import { api } from '../api/client';
import { AiStatus } from '../types';

interface ChatMsg {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  provider: 'gemini' | 'openai' | 'offline';
  createdAt: string;
}

const QUICK_PROMPTS = [
  'Analyze my overall preparation',
  'What should I study today?',
  'Which subject is my weakest?',
  'How much of my DSA is completed?',
  'Give me a 3-hour study plan',
  'Explain Binary Search with a quick example',
];

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<{ messages: ChatMsg[]; aiStatus: AiStatus }>('/mentor/messages')
      .then((d) => {
        setMessages(d.messages);
        setAiStatus(d.aiStatus);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load AI Mentor conversation.');
      })
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    setError('');
    setInput('');
    setSending(true);
    try {
      const res = await api<{
        userMessage: ChatMsg;
        assistantMessage: ChatMsg;
        aiConnected: boolean;
        provider: 'gemini' | 'openai' | 'offline';
      }>('/mentor/chat', {
        method: 'POST',
        body: JSON.stringify({ message: content }),
      });
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      if (res.provider === 'offline') {
        setError('Live Gemini API did not respond, so a local progress summary was returned. Please retry.');
      }
    } catch (err) {
      setInput(content);
      setError(err instanceof Error ? err.message : 'Failed to get a reply from AI Mentor.');
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    setError('');
    try {
      await api('/mentor/messages', { method: 'DELETE' });
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear chat history.');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> DEVTRACK AI Mentor
          </h1>
          <p className="text-xs text-zinc-400">
            Grounded in your actual MongoDB progress, weak subjects, revisions, and quiz history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-medium px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 ${
              aiStatus?.configured
                ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/12 border-amber-500/30 text-amber-300'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${aiStatus?.configured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {aiStatus?.configured ? `Live: ${aiStatus.provider} (${aiStatus.model})` : 'Offline Fallback'}
          </span>
          {messages.length > 0 && (
            <button onClick={clearHistory} className="btn-ghost p-2 rounded-lg text-zinc-400 hover:text-rose-400" title="Clear chat">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Chat Transcript */}
      <div className="flex-1 overflow-y-auto glass-card p-4 space-y-4">
        {loadingHistory ? (
          <div className="h-full flex items-center justify-center text-xs text-zinc-400">
            Loading conversation history...
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-8">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/20 border border-violet-500/30 flex items-center justify-center">
              <Bot className="w-7 h-7 text-violet-300" />
            </div>
            <div>
              <h2 className="font-semibold text-base">Ask your personal learning mentor anything</h2>
              <p className="text-xs text-zinc-400 max-w-md mt-1">
                Try one of the prompts below. Every progress answer reflects your real saved data.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-xl">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  onClick={() => sendMessage(qp)}
                  className="btn-ghost px-3 py-1.5 rounded-full text-xs hover:border-violet-400/50"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m._id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="h-7 w-7 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-violet-300" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                    : 'bg-white/[0.04] border border-white/[0.08] text-zinc-200'
                }`}
              >
                {m.content}
                {m.role === 'assistant' && (
                  <div className="mt-2 text-[10px] text-zinc-500 uppercase tracking-wider">
                    Provider: {m.provider}
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <div className="h-7 w-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <UserIcon className="w-4 h-4 text-cyan-300" />
                </div>
              )}
            </div>
          ))
        )}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-zinc-400 pl-10">
            <span className="h-2 w-2 rounded-full bg-purple-400 animate-pulse" />
            Analyzing your preparation data...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your progress, weak areas, study plan, or any CS concept..."
          className="input-field flex-1 px-4 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="btn-primary px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
        >
          <Send className="w-4 h-4" /> Send
        </button>
      </form>
    </div>
  );
}
