import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";

export const Route = createFileRoute("/app/wellness")({ component: WellnessPage });

interface MoodEntry { id: string; mood: string; created_at: string }

const reflections = [
  "What are three things you're grateful for today?",
  "What's one thing you did today that moved you closer to your goals?",
  "Describe a moment today when you felt truly present.",
  "What's one kind thing you can do for yourself tomorrow?",
  "What emotion did you feel most strongly today, and why?",
];

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WellnessPage() {
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [reflectionIdx, setReflectionIdx] = useState(0);
  const [reflection, setReflection] = useState("");
  const [savingMood, setSavingMood] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const fetchMoods = async () => {
    try {
      const res = await fetch("/api/wellness/mood", { credentials: "include" });
      const data = await res.json();
      if (res.ok) setMoods(data.moods);
      else setError(data.error || "Failed to load");
    } catch { setError("Could not connect"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMoods(); }, []);

  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      intervalRef.current = setInterval(() => setTimerSeconds(s => s - 1), 1000);
    } else if (timerSeconds === 0) setTimerRunning(false);
    return () => clearInterval(intervalRef.current);
  }, [timerRunning, timerSeconds]);

  const logMood = async (mood: string) => {
    setSavingMood(true);
    try {
      const res = await fetch("/api/wellness/mood", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ mood }),
      });
      const data = await res.json();
      if (res.ok) setMoods(prev => [data.mood, ...prev]);
    } catch { setError("Failed to save mood"); }
    finally { setSavingMood(false); }
  };

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // Build calendar data
  const today = new Date();
  const days: { date: Date; mood: string | null }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const ds = d.toISOString().split("T")[0];
    const found = moods.find(m => m.created_at.startsWith(ds));
    days.push({ date: d, mood: found?.mood || null });
  }

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Wellness</h1>
        <p className="mt-1 text-secondary-500">Track mood, sleep, and balance</p>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {/* Quick mood log */}
      <div className="mb-6 rounded-2xl border border-secondary-200 bg-white p-4 dark:border-secondary-700 dark:bg-secondary-800">
        <p className="text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-3">How are you feeling right now?</p>
        <div className="flex gap-2">
          {["😊","😌","😐","😤","😢","🥰","🤔","😴"].map(emoji => (
            <button key={emoji} onClick={() => logMood(emoji)} disabled={savingMood}
              className="flex h-12 w-12 items-center justify-center rounded-xl text-xl hover:scale-110 hover:bg-secondary-100 transition-all dark:hover:bg-secondary-700 disabled:opacity-50">
              {emoji}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Mood Calendar */}
        <div className="rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
          <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
            <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Mood Calendar</h2>
          </div>
          <div className="p-6">
            {loading ? <p className="text-sm text-secondary-400">Loading…</p> : (
              <div className="grid grid-cols-7 gap-1.5">
                {["S","M","T","W","T","F","S"].map(d => <div key={d} className="text-center text-xs text-secondary-400 pb-1">{d}</div>)}
                {/* Empty cells for start of month alignment */}
                {Array.from({ length: new Date(days[0].date.getDay()) }).map((_, i) => <div key={`e${i}`} />)}
                {days.map((d, i) => (
                  <div key={i} className="flex aspect-square items-center justify-center rounded-lg bg-secondary-50 text-lg dark:bg-secondary-800/50"
                    title={`${d.date.toLocaleDateString()}${d.mood ? ` — ${d.mood}` : ""}`}>
                    {d.mood || <span className="text-xs text-secondary-300">{d.date.getDate()}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mindfulness Timer */}
        <div className="rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
          <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
            <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Mindfulness Timer</h2>
          </div>
          <div className="flex flex-col items-center p-8">
            <div className="mb-6 flex h-32 w-32 items-center justify-center rounded-full border-4 border-[#C4728C]/20">
              <span className="font-display text-3xl font-bold text-[#C4728C]">{fmt(timerSeconds)}</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setTimerRunning(!timerRunning)}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  timerRunning ? "border-2 border-[#C4728C] text-[#C4728C] hover:bg-[#C4728C]/5" : "bg-[#C4728C] text-white hover:bg-[#B4627C]"
                }`}>{timerRunning ? "Pause" : timerSeconds < 300 ? "Resume" : "Start 5 min"}</button>
              <button onClick={() => { setTimerRunning(false); setTimerSeconds(300); }}
                className="rounded-full border border-secondary-200 px-4 py-2.5 text-sm text-secondary-400 hover:text-secondary-600 dark:border-secondary-600">Reset</button>
            </div>
          </div>
        </div>

        {/* Daily Reflection */}
        <div className="lg:col-span-2 rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
          <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
            <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Daily Reflection</h2>
          </div>
          <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-[#C4728C] italic">"{reflections[reflectionIdx]}"</p>
              <button onClick={() => setReflectionIdx((reflectionIdx + 1) % reflections.length)}
                className="rounded-full p-1.5 text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700" title="Next prompt">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
            </div>
            <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="Write your reflection here…" rows={4}
              className="w-full resize-none rounded-xl border border-secondary-200 bg-transparent p-4 text-sm text-secondary-700 placeholder-secondary-400 focus:border-[#C4728C] focus:outline-none focus:ring-2 focus:ring-[#C4728C]/10 dark:border-secondary-600 dark:text-secondary-200" />
            <button onClick={async () => {
              if (!reflection.trim()) return;
              await fetch("/api/journal", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ content: reflection, tags: "wellness" }) });
              setReflection("");
            }} disabled={!reflection.trim()}
              className="mt-3 rounded-full bg-[#C4728C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B4627C] transition-all disabled:opacity-40">
              Save Reflection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
