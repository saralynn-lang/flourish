import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { signup } from "~/lib/auth-server";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await signup({ data: { name, email, password } });
      if (result.error) throw new Error(result.error);
      // Store token in localStorage for client-side auth checks
      if (result.token) localStorage.setItem("flourish_token", result.token);
      window.location.href = "/app/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-secondary-50 px-6 dark:bg-secondary-900">
      <div className="w-full max-w-md">
        <a href="/" className="mb-10 flex justify-center">
          <img src="/logo-wordmark.png" alt="Flourish" className="h-6 w-auto dark:brightness-0 dark:invert" />
        </a>

        <div className="rounded-2xl border border-secondary-200 bg-white p-8 shadow-sm dark:border-secondary-700 dark:bg-secondary-800">
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Create your account</h1>
          <p className="mt-2 text-sm text-secondary-500">Start your journey to flourishing</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">Full Name</label>
              <input
                id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                required placeholder="Sarah Johnson"
                className="mt-1.5 w-full rounded-xl border border-secondary-200 bg-white px-4 py-3 text-sm placeholder-secondary-400 transition-colors focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/10 dark:border-secondary-600 dark:bg-secondary-800 dark:placeholder-secondary-500"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">Email</label>
              <input
                id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                required placeholder="sarah@example.com"
                className="mt-1.5 w-full rounded-xl border border-secondary-200 bg-white px-4 py-3 text-sm placeholder-secondary-400 transition-colors focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/10 dark:border-secondary-600 dark:bg-secondary-800 dark:placeholder-secondary-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">Password</label>
              <input
                id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                required placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-xl border border-secondary-200 bg-white px-4 py-3 text-sm placeholder-secondary-400 transition-colors focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/10 dark:border-secondary-600 dark:bg-secondary-800 dark:placeholder-secondary-500"
              />
            </div>

            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-500/20 transition-all hover:bg-primary-600 disabled:opacity-60"
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-secondary-400">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-primary-500 hover:text-primary-600">Sign in</a>
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-secondary-400">
          &copy; {new Date().getFullYear()} Flourish. All rights reserved.
        </p>
      </div>
    </div>
  );
}