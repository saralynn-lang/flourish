import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/app/dashboard")({
  component: DashboardPage,
});

const stats = [
  { label: "Day Streak", value: "12", unit: "days", emoji: "🔥", color: "text-[#D4933C]" },
  { label: "Journal Entries", value: "37", unit: "this month", emoji: "📓", color: "text-[#4A9E9E]" },
  { label: "Goals Completed", value: "8", unit: "of 12", emoji: "🎯", color: "text-[#8B6BAE]" },
  { label: "Life Score", value: "76", unit: "/100", emoji: "✨", color: "text-primary-500" },
];

const recentActivity = [
  { emoji: "📝", text: "Wrote a journal entry", time: "2 hours ago", color: "bg-[#4A9E9E]/10 text-[#4A9E9E]" },
  { emoji: "✅", text: "Completed morning meditation", time: "5 hours ago", color: "bg-[#D4933C]/10 text-[#D4933C]" },
  { emoji: "🎯", text: "Set a new goal: Run 10K", time: "Yesterday", color: "bg-[#8B6BAE]/10 text-[#8B6BAE]" },
  { emoji: "💰", text: "Reviewed monthly budget", time: "Yesterday", color: "bg-[#3D8B5E]/10 text-[#3D8B5E]" },
  { emoji: "🧘", text: "Completed evening reflection", time: "2 days ago", color: "bg-[#C4728C]/10 text-[#C4728C]" },
];

function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl p-6 lg:p-8">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">
          Good morning! ☀️
        </h1>
        <p className="mt-1 text-secondary-500">You've been consistent this week. Keep it up.</p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-secondary-200 bg-white p-5 dark:border-secondary-700 dark:bg-secondary-800">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-secondary-500">{s.label}</span>
              <span className="text-lg">{s.emoji}</span>
            </div>
            <div className={`mt-2 font-display text-3xl font-bold ${s.color}`}>
              {s.value}
              <span className="ml-1 text-sm font-normal text-secondary-400">{s.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Activity feed */}
        <div className="lg:col-span-2 rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
          <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Recent Activity</h2>
          <div className="mt-4 space-y-4">
            {recentActivity.map((a, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm ${a.color}`}>{a.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-secondary-700 dark:text-secondary-200">{a.text}</p>
                  <p className="text-xs text-secondary-400">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Coach Tip */}
        <div className="rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
          <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Coach Tip</h2>
          <div className="mt-4 rounded-xl border-l-[3px] border-accent-500 bg-accent-500/5 p-4">
            <p className="text-sm italic text-secondary-600 dark:text-secondary-300">
              "I notice you journal most consistently on weekdays. Try adding a brief weekend reflection — even two sentences can make a difference."
            </p>
          </div>
          <div className="mt-6">
            <h3 className="text-sm font-medium text-secondary-500">Weekly Progress</h3>
            <div className="mt-3 flex items-end gap-1.5">
              {[40, 65, 45, 80, 55, 70, 60].map((h, i) => (
                <div key={i} className="flex-1">
                  <div className="mx-auto w-full rounded-t-md bg-primary-200 transition-all dark:bg-primary-800" style={{ height: `${h}%`, minHeight: "4px", maxHeight: "80px" }}>
                    <div className="rounded-t-md bg-primary-500 transition-all" style={{ height: `${h}%`, minHeight: "4px" }} />
                  </div>
                  <p className="mt-1 text-center text-[10px] text-secondary-400">{["M","T","W","T","F","S","S"][i]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
