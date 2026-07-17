import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/app/journal")({ component: JournalPage });

const moods = [
  { emoji: "😊", label: "Happy" },
  { emoji: "😌", label: "Calm" },
  { emoji: "😐", label: "Neutral" },
  { emoji: "😤", label: "Frustrated" },
  { emoji: "😢", label: "Sad" },
  { emoji: "🥰", label: "Loved" },
  { emoji: "🤔", label: "Thoughtful" },
  { emoji: "😴", label: "Tired" },
];

interface Entry { id: string; content: string; mood: string; tags: string; created_at: string }

export default function JournalPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedMood, setSelectedMood] = useState("");
  const [entryText, setEntryText] = useState("");
  const [showAI, setShowAI] = useState(false);

  const fetchEntries = async () => {
    try {
      const res = await fetch("/api/journal", { credentials: "include" });
      const data = await res.json();
      if (res.ok) setEntries(data.entries);
      else setError(data.error || "Failed to load entries");
    } catch { setError("Could not connect to server"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEntries(); }, []);

  const handleSave = async () => {
    if (!entryText.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: entryText, mood: selectedMood }),
      });
      const data = await res.json();
      if (res.ok) {
        setEntries([data.entry, ...entries]);
        setEntryText("");
        setSelectedMood("");
        setShowAI(true);
      } else setError(data.error || "Failed to save entry");
    } catch { setError("Could not connect to server"); }
    finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Journal</h1>
          <p className="mt-1 text-secondary-500">Reflect, process, and grow</p>
        </div>
        <span className="text-sm text-secondary-400">{entries.length} entries</span>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {/* Write entry */}
      <div className="rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
        <textarea value={entryText} onChange={(e) => setEntryText(e.target.value)}
          placeholder="What's on your mind today?" rows={6}
          className="w-full resize-none border-0 bg-transparent font-body text-lg leading-relaxed text-secondary-700 placeholder-secondary-400 focus:outline-none dark:text-secondary-200 dark:placeholder-secondary-500"
        />
        <div className="mt-4 flex items-center gap-2 border-t border-secondary-100 pt-4 dark:border-secondary-700">
          <span className="text-sm text-secondary-400 mr-1">Mood:</span>
          {moods.map((m) => (
            <button key={m.label} onClick={() => setSelectedMood(selectedMood === m.emoji ? "" : m.emoji)} title={m.label}
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg transition-all ${
                selectedMood === m.emoji ? "scale-125 bg-[#4A9E9E]/15 ring-2 ring-[#4A9E9E]/30" : "hover:scale-110 hover:bg-secondary-100 dark:hover:bg-secondary-700"}`}>
              {m.emoji}
            </button>
          ))}
          <div className="flex-1" />
          <button onClick={handleSave} disabled={saving || !entryText.trim()}
            className="rounded-full bg-[#4A9E9E] px-5 py-2 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#3A8E8E] disabled:opacity-40">
            {saving ? "Saving…" : "Save Entry"}
          </button>
        </div>
      </div>

      {showAI && (
        <div className="mt-6 animate-fade-in rounded-2xl border-l-[3px] border-accent-500 bg-accent-500/5 p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm">✨</span>
            <span className="text-sm font-semibold text-accent-600 dark:text-accent-400">AI Reflection</span>
          </div>
          <p className="text-sm italic text-secondary-600 dark:text-secondary-300">
            "I notice themes of growth in your writing. Keep exploring these thoughts — clarity often comes through the process itself."
          </p>
        </div>
      )}

      <div className="mt-8 space-y-4">
        <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Recent Entries</h2>
        {loading ? (
          <p className="text-sm text-secondary-400">Loading entries…</p>
        ) : entries.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-secondary-200 p-8 text-center text-sm text-secondary-400 dark:border-secondary-700">
            No entries yet. Write your first one above.
          </p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className="group rounded-2xl border border-secondary-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-secondary-700 dark:bg-secondary-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-secondary-400">{new Date(e.created_at).toLocaleDateString()}</span>
                  {e.mood && <span className="text-lg">{e.mood}</span>}
                </div>
                <span className="text-xs text-secondary-400">{e.content.split(/\s+/).filter(Boolean).length} words</span>
              </div>
              <p className="text-sm leading-relaxed text-secondary-600 dark:text-secondary-300">
                {e.content.slice(0, 200)}{e.content.length > 200 ? "…" : ""}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
