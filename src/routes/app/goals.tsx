import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/app/goals")({ component: GoalsPage });

interface Goal { id: string; title: string; description: string; category: string; target_date: string; status: string; progress: number; created_at: string }

const categories = ["Short-term", "Long-term", "Yearly"] as const;
const catColors: Record<string, string> = { "Short-term": "#8B6BAE", "Long-term": "#5B6FB8", "Yearly": "#4A9E7B" };

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: "", category: "Short-term" as typeof categories[number] });
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/goals", { credentials: "include" });
      const data = await res.json();
      if (res.ok) setGoals(data.goals);
      else setError(data.error || "Failed to load goals");
    } catch { setError("Could not connect"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const addGoal = async () => {
    if (!newGoal.title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ title: newGoal.title, category: newGoal.category }),
      });
      const data = await res.json();
      if (res.ok) {
        setGoals([data.goal, ...goals]);
        setNewGoal({ title: "", category: "Short-term" });
        setShowAdd(false);
      } else setError(data.error || "Failed to add goal");
    } catch { setError("Could not connect"); }
    finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Goals</h1>
          <p className="mt-1 text-secondary-500">Set, track, and achieve</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="rounded-full bg-[#8B6BAE] px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-[#7B5B9E] transition-all">+ New Goal</button>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {showAdd && (
        <div className="mb-6 animate-fade-in rounded-2xl border border-secondary-200 bg-white p-5 dark:border-secondary-700 dark:bg-secondary-800">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input value={newGoal.title} onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })} placeholder="What do you want to achieve?"
              className="flex-1 rounded-xl border border-secondary-200 px-4 py-2.5 text-sm placeholder-secondary-400 focus:border-[#8B6BAE] focus:outline-none focus:ring-2 focus:ring-[#8B6BAE]/10 dark:border-secondary-600 dark:bg-secondary-800"
              onKeyDown={(e) => e.key === "Enter" && addGoal()} />
            <select value={newGoal.category} onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value as typeof categories[number] })}
              className="rounded-xl border border-secondary-200 px-3 py-2.5 text-sm dark:border-secondary-600 dark:bg-secondary-800">
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
            <button onClick={addGoal} disabled={saving} className="rounded-xl bg-[#8B6BAE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7B5B9E] disabled:opacity-60">{saving ? "…" : "Add"}</button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {loading ? <p className="col-span-2 text-sm text-secondary-400">Loading goals…</p> : goals.length === 0 ? (
          <p className="col-span-2 rounded-2xl border border-dashed border-secondary-200 p-8 text-center text-sm text-secondary-400 dark:border-secondary-700">No goals yet. Create your first goal above.</p>
        ) : goals.map(g => {
          const color = catColors[g.category] || "#8B6BAE";
          return (
            <div key={g.id} className="rounded-2xl border border-secondary-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-secondary-700 dark:bg-secondary-800">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white mb-2" style={{ backgroundColor: color }}>{g.category}</span>
                  <h3 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">{g.title}</h3>
                  {g.description && <p className="mt-1 text-sm text-secondary-500">{g.description}</p>}
                </div>
                <span className="font-display text-2xl font-bold" style={{ color }}>{g.progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-secondary-100 dark:bg-secondary-700">
                <div className="h-2 rounded-full transition-all" style={{ width: `${g.progress}%`, backgroundColor: color }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-secondary-400">
                <span>{g.status}</span>
                {g.target_date && <span>Due: {new Date(g.target_date).toLocaleDateString()}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
