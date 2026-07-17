import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/app/coaching")({ component: CoachingPage });

const suggestedTopics = [
  { text: "I'm feeling stuck in my career", category: "goal_checkin" },
  { text: "Help me prepare for a difficult conversation", category: "conversation_prep" },
  { text: "How do I build better habits?", category: "habit_encouragement" },
  { text: "Give me a weekly reflection prompt", category: "journal_reflection" },
  { text: "I want to improve my work-life balance", category: "goal_checkin" },
];

interface Message { role: "user" | "ai"; text: string }

interface Session { id: string; session_type: string; summary: string; created_at: string }

export default function CoachingPage() {
  const [messages, setMessages] = useState<Message[]>([{ role: "ai", text: "Hi! I'm your Flourish coach. How can I help you today?" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showSessions, setShowSessions] = useState(false);

  useEffect(() => {
    fetch("/api/coaching/sessions", { credentials: "include" })
      .then(r => r.json()).then(d => { if (d.sessions) setSessions(d.sessions); }).catch(() => {});
  }, []);

  const sendMessage = async (text: string, category: string = "goal_checkin") => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/coaching/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ message: text, category }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { role: "ai", text: data.response }]);
        setSessions(prev => [{ id: data.sessionId, session_type: category, summary: text, created_at: new Date().toISOString() }, ...prev]);
      } else setError(data.error || "Failed to get response");
    } catch { setError("Could not connect to coach"); }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col p-6 lg:p-8" style={{ height: "calc(100dvh - 4rem)" }}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Coaching</h1>
          <p className="mt-1 text-secondary-500">Personalized guidance, always available</p>
        </div>
        <button onClick={() => setShowSessions(!showSessions)} className="rounded-full border border-secondary-200 px-4 py-2 text-sm text-secondary-500 hover:bg-secondary-50 dark:border-secondary-600 dark:hover:bg-secondary-700">
          {showSessions ? "Chat" : "History"}
        </button>
      </div>

      {error && <div className="mb-3 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {showSessions ? (
        <div className="flex-1 overflow-y-auto space-y-3">
          {sessions.length === 0 ? (
            <p className="text-sm text-secondary-400">No coaching sessions yet.</p>
          ) : sessions.map(s => (
            <div key={s.id} className="rounded-xl border border-secondary-200 bg-white p-4 dark:border-secondary-700 dark:bg-secondary-800">
              <p className="text-xs text-secondary-400">{new Date(s.created_at).toLocaleDateString()} · {s.session_type}</p>
              <p className="mt-1 text-sm text-secondary-700 dark:text-secondary-200">{s.summary}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 ${
                  m.role === "user" ? "bg-[#4A9E7B] text-white" : "border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200"
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-line">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && <p className="text-sm text-secondary-400 italic">Coach is thinking…</p>}
            {messages.length <= 1 && (
              <div className="mt-6">
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-secondary-400">Suggested topics</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTopics.map(t => (
                    <button key={t.text} onClick={() => sendMessage(t.text, t.category)}
                      className="rounded-full border border-secondary-200 bg-white px-4 py-2 text-sm text-secondary-600 hover:border-[#4A9E7B] hover:text-[#4A9E7B] transition-colors dark:border-secondary-700 dark:bg-secondary-800 dark:text-secondary-300">
                      {t.text}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your coach anything…"
              className="flex-1 rounded-2xl border border-secondary-200 bg-white px-5 py-3 text-sm placeholder-secondary-400 focus:border-[#4A9E7B] focus:outline-none focus:ring-2 focus:ring-[#4A9E7B]/10 dark:border-secondary-700 dark:bg-secondary-800 dark:placeholder-secondary-500"
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)} />
            <button onClick={() => sendMessage(input)} disabled={loading} className="rounded-2xl bg-[#4A9E7B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3A8E6B] transition-all disabled:opacity-60">Send</button>
          </div>
        </>
      )}
    </div>
  );
}
