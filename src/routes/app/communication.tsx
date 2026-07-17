import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/app/communication")({ component: CommunicationPage });

const scenarios = [
  { title: "Asking for a raise", context: "You've been at the company for 18 months and exceeded targets.", tips: ["Lead with impact data", "Practice the ask out loud", "Prepare for objections"] },
  { title: "Giving critical feedback", context: "A teammate consistently misses deadlines.", tips: ["Use 'I' statements", "Focus on behavior, not person", "Offer to help find solutions"] },
  { title: "Setting boundaries", context: "Your manager messages you after hours.", tips: ["Be clear and kind", "Propose alternatives", "Reinforce consistently"] },
];

export default function CommunicationPage() {
  const [activeTab, setActiveTab] = useState<"prep" | "write">("prep");
  const [draftText, setDraftText] = useState("");
  const [selectedScenario, setSelectedScenario] = useState<typeof scenarios[0] | null>(null);
  const [coachResponse, setCoachResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const getFeedback = async () => {
    if (!draftText.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/coaching/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ message: draftText, category: "conversation_prep" }),
      });
      const data = await res.json();
      if (res.ok) setCoachResponse(data.response);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const practiceScenario = async (scenario: typeof scenarios[0]) => {
    setSelectedScenario(scenario);
    setLoading(true);
    try {
      const res = await fetch("/api/coaching/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ message: `Help me prepare for: ${scenario.title}. ${scenario.context}`, category: "conversation_prep" }),
      });
      const data = await res.json();
      if (res.ok) setCoachResponse(data.response);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Communication</h1>
        <p className="mt-1 text-secondary-500">Prepare for every conversation</p>
      </div>

      <div className="mb-6 flex gap-1 rounded-2xl bg-secondary-100 p-1 dark:bg-secondary-800">
        {(["prep", "write"] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
              activeTab === t ? "bg-white text-secondary-700 shadow-sm dark:bg-secondary-700 dark:text-secondary-200" : "text-secondary-400 hover:text-secondary-600"}`}>
            {t === "prep" ? "🎯 Conversation Prep" : "✍️ Writing Assistant"}
          </button>
        ))}
      </div>

      {activeTab === "prep" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {scenarios.map(s => (
            <button key={s.title} onClick={() => practiceScenario(s)}
              className={`rounded-2xl border p-5 text-left transition-all ${
                selectedScenario?.title === s.title ? "border-[#D4726A] bg-[#D4726A]/5 shadow-md" : "border-secondary-200 bg-white hover:border-[#D4726A]/50 dark:border-secondary-700 dark:bg-secondary-800"
              }`}>
              <h3 className="font-display text-base font-semibold text-secondary-700 dark:text-secondary-200">{s.title}</h3>
              <p className="mt-2 text-sm text-secondary-500">{s.context}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
          <textarea value={draftText} onChange={(e) => setDraftText(e.target.value)}
            placeholder="Start writing your message or email…" rows={8}
            className="w-full resize-none border-0 bg-transparent text-secondary-700 placeholder-secondary-400 focus:outline-none dark:text-secondary-200 dark:placeholder-secondary-500" />
          <div className="mt-4 flex items-center justify-between border-t border-secondary-100 pt-4 dark:border-secondary-700">
            <span className="text-xs text-secondary-400">{draftText.length} chars</span>
            <button onClick={getFeedback} disabled={loading || !draftText.trim()}
              className="rounded-full bg-[#D4726A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C4625A] transition-all disabled:opacity-40">
              {loading ? "Thinking…" : "Get Feedback"}
            </button>
          </div>
        </div>
      )}

      {selectedScenario && (
        <div className="mt-6 animate-fade-in rounded-2xl border border-[#D4726A]/30 bg-[#D4726A]/5 p-6">
          <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">{selectedScenario.title}</h2>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D4726A]">Tips</p>
            {selectedScenario.tips.map((t, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D4726A]/15 text-xs font-semibold text-[#D4726A]">{i+1}</span>
                <p className="text-sm text-secondary-600 dark:text-secondary-300">{t}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {coachResponse && (
        <div className="mt-4 animate-fade-in rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-500 mb-2">Coach Feedback</p>
          <p className="text-sm leading-relaxed text-secondary-600 dark:text-secondary-300 whitespace-pre-line">{coachResponse}</p>
        </div>
      )}
    </div>
  );
}
