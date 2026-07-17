import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/app/habits")({ component: HabitsPage });

interface Habit { id: string; name: string; description: string; frequency: string; streak: number; completedToday: boolean; created_at: string }

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newHabit, setNewHabit] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchHabits = async () => {
    try {
      const res = await fetch("/api/habits", { credentials: "include" });
      const data = await res.json();
      if (res.ok) setHabits(data.habits);
      else setError(data.error || "Failed to load habits");
    } catch { setError("Could not connect to server"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHabits(); }, []);

  const toggleHabit = async (habit: Habit) => {
    try {
      const res = await fetch(`/api/habits/${habit.id}/log`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setHabits(habits.map(h => h.id === habit.id ? { ...h, completedToday: !h.completedToday, streak: data.streak } : h));
      }
    } catch { setError("Failed to update habit"); }
  };

  const addHabit = async () => {
    if (!newHabit.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/habits", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ name: newHabit, frequency: "daily" }),
      });
      const data = await res.json();
      if (res.ok) {
        setHabits([...habits, { ...data.habit, completedToday: false }]);
        setNewHabit(""); setShowAdd(false);
      } else setError(data.error || "Failed to add habit");
    } catch { setError("Could not connect"); }
    finally { setSaving(false); }
  };

  const completed = habits.filter(h => h.completedToday).length;

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Habits</h1>
          <p className="mt-1 text-secondary-500">Build routines that stick</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="rounded-full bg-[#D4933C] px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-[#C4832C] transition-all">+ New Habit</button>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {showAdd && (
        <div className="mb-6 animate-fade-in rounded-2xl border border-secondary-200 bg-white p-4 dark:border-secondary-700 dark:bg-secondary-800">
          <div className="flex gap-3">
            <input value={newHabit} onChange={(e) => setNewHabit(e.target.value)} placeholder="What habit do you want to build?"
              className="flex-1 rounded-xl border border-secondary-200 bg-white px-4 py-2.5 text-sm placeholder-secondary-400 focus:border-[#D4933C] focus:outline-none focus:ring-2 focus:ring-[#D4933C]/10 dark:border-secondary-600 dark:bg-secondary-800"
              onKeyDown={(e) => e.key === "Enter" && addHabit()} />
            <button onClick={addHabit} disabled={saving} className="rounded-xl bg-[#D4933C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C4832C] disabled:opacity-60">{saving ? "…" : "Add"}</button>
          </div>
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: "Done Today", value: `${completed}/${habits.length}`, color: "#D4933C" },
          { label: "Best Streak", value: String(Math.max(0, ...habits.map(h => h.streak))), color: "#D4933C" },
          { label: "Rate", value: habits.length ? `${Math.round((completed/habits.length)*100)}%` : "—", color: "#D4933C" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl border border-secondary-200 bg-white p-4 text-center dark:border-secondary-700 dark:bg-secondary-800">
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-secondary-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
        <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
          <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Today</h2>
        </div>
        <div className="divide-y divide-secondary-100 dark:divide-secondary-700">
          {loading ? <p className="px-6 py-8 text-sm text-secondary-400">Loading…</p> : habits.length === 0 ? (
            <p className="px-6 py-8 text-sm text-secondary-400">No habits yet. Add your first habit above.</p>
          ) : habits.map(h => (
            <div key={h.id} className="flex items-center gap-4 px-6 py-4">
              <button onClick={() => toggleHabit(h)} className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border-2 transition-all ${
                h.completedToday ? "border-[#D4933C] bg-[#D4933C] text-white" : "border-secondary-300 dark:border-secondary-600"
              }`}>
                {h.completedToday && <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>}
              </button>
              <span className={`flex-1 text-sm font-medium ${h.completedToday ? "text-secondary-400 line-through" : "text-secondary-700 dark:text-secondary-200"}`}>{h.name}</span>
              <span className="text-sm font-semibold text-[#D4933C]">🔥 {h.streak}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
