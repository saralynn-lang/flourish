import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const navModules = [
  { path: "/app/dashboard", label: "Dashboard", emoji: "🏠", color: "bg-primary-500" },
  { path: "/app/coaching", label: "Coaching", emoji: "🧠", color: "bg-[#4A9E7B]" },
  { path: "/app/communication", label: "Communication", emoji: "💬", color: "bg-[#D4726A]" },
  { path: "/app/habits", label: "Habits", emoji: "✅", color: "bg-[#D4933C]" },
  { path: "/app/journal", label: "Journal", emoji: "📓", color: "bg-[#4A9E9E]" },
  { path: "/app/goals", label: "Goals", emoji: "🎯", color: "bg-[#8B6BAE]" },
  { path: "/app/finance", label: "Finance", emoji: "💰", color: "bg-[#3D8B5E]" },
  { path: "/app/wellness", label: "Wellness", emoji: "🧘", color: "bg-[#C4728C]" },
];

function AppLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden bg-secondary-50 dark:bg-secondary-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-secondary-200 bg-white transition-transform duration-300 dark:border-secondary-700 dark:bg-secondary-800 lg:static lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-secondary-100 px-5 dark:border-secondary-700">
          <img src="/logo-icon.png" alt="Flourish" className="h-8 w-8" />
          <span className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Flourish</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-widest text-secondary-400">Main</p>
          {navModules.map((mod) => {
            const isActive = location.pathname === mod.path || (mod.path !== "/app/dashboard" && location.pathname.startsWith(mod.path));
            return (
              <Link
                key={mod.path}
                to={mod.path}
                onClick={() => setSidebarOpen(false)}
                className={`mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-secondary-100 text-secondary-700 dark:bg-secondary-700 dark:text-secondary-100"
                    : "text-secondary-500 hover:bg-secondary-50 hover:text-secondary-700 dark:text-secondary-400 dark:hover:bg-secondary-700/50 dark:hover:text-secondary-200"
                }`}
              >
                <span className={`flex h-6 w-6 items-center justify-center rounded-md text-xs ${isActive ? mod.color + " text-white" : ""}`}>
                  {mod.emoji}
                </span>
                {mod.label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="border-t border-secondary-100 p-4 dark:border-secondary-700">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-600 dark:bg-primary-900/30 dark:text-primary-300">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-secondary-700 dark:text-secondary-200">User</p>
              <p className="truncate text-xs text-secondary-400">user@flourish.app</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-secondary-200 bg-white px-6 dark:border-secondary-700 dark:bg-secondary-800">
          <button onClick={() => setSidebarOpen(true)} className="rounded-xl p-2 text-secondary-500 hover:bg-secondary-100 lg:hidden dark:hover:bg-secondary-700">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <button className="rounded-xl p-2 text-secondary-400 hover:bg-secondary-100 hover:text-secondary-600 dark:hover:bg-secondary-700 dark:hover:text-secondary-300">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
            <button className="relative rounded-xl p-2 text-secondary-400 hover:bg-secondary-100 hover:text-secondary-600 dark:hover:bg-secondary-700 dark:hover:text-secondary-300">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#D4726A]" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
