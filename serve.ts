// Production server for the built site. The TanStack Start build emits a portable
// fetch handler (dist/server/server.js) plus static client assets (dist/client);
// this wraps them in a Bun server on port 3000 — static files first, SSR for the
// rest. Run `bun run build` before starting. Restart it with `bun run publish`.
//
// Starting a new instance supersedes the old one: it frees the port no matter
// which user owns the current server (provisioning starts it as `engine`; a team
// member's `bun run publish` runs as their own user), so publish never collides
// with an already-running server. Every sandbox user has passwordless sudo, so
// the takeover works across user boundaries.
import handler from "./dist/server/server.js";
import { hashPassword, verifyPassword, signToken, verifyToken, setAuthCookie, clearAuthCookie } from "./src/lib/auth.ts";
import { randomUUID } from "node:crypto";

// ── Inline dbQuery to avoid TypeScript import issues ───────────────────────────
function dbQuery<T = any>(sql: string): T[] {
  const proc = Bun.spawnSync(["team-db", sql], { env: { ...process.env } });
  if (proc.exitCode !== 0) throw new Error(proc.stderr.toString().trim() || `DB error (exit ${proc.exitCode})`);
  const stdout = proc.stdout.toString().trim();
  return stdout ? JSON.parse(stdout) as T[] : [];
}
function esc(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return String(val);
  return `'${val.replace(/'/g, "''")}'`;
}

// Pinned, NOT read from the environment. The published preview URL
// (<label>.<PUBLIC_SITE_DOMAIN>) is reverse-proxied to 0.0.0.0:3000 inside the
// sandbox, so the default site MUST bind there. Bun auto-loads .env files, so
// honouring process.env.PORT/HOST would let a stray env var or a .env in the site
// dir silently move the site off :3000 (or onto loopback) and break the public URL.
const PORT = 3000;
const HOST = "0.0.0.0";
const CLIENT_DIR = `${import.meta.dir}/dist/client`;

// ── Auth Helper ────────────────────────────────────────────────────────────────

function getAuthUser(req: Request): { id: string; email: string; name: string } | null {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/flourish_token=([^;]+)/);
  if (!match) return null;
  return verifyToken(match[1]);
}

// ── Template-based AI Coaching Engine ──────────────────────────────────────────

type CoachingCategory = "goal_checkin" | "habit_encouragement" | "journal_reflection" | "conversation_prep";

interface CoachingContext {
  userName: string;
  category: CoachingCategory;
  userMessage?: string;
  recentHabits?: { name: string; streak: number }[];
  activeGoals?: { title: string; progress: number }[];
}

function generateCoachingResponse(ctx: CoachingContext): string {
  const { userName, category, userMessage } = ctx;
  const greetings = [
    `Hey ${userName}, I've been thinking about you.`,
    `${userName}, great to connect with you.`,
    `Right on time, ${userName}. Let's dive in.`,
  ];
  const closings = [
    "How does that sound?",
    "Let me know what you think.",
    "You've got this — I believe in you.",
    "Small steps lead to big changes.",
  ];
  const greeting = greetings[Math.floor(Math.random() * greetings.length)];
  const closing = closings[Math.floor(Math.random() * closings.length)];
  let body = "";

  switch (category) {
    case "goal_checkin": {
      const goals = ctx.activeGoals || [];
      if (goals.length === 0) {
        body = `I noticed you don't have any active goals right now. Want to set one? Even a small one — like reading 10 pages a day — can build momentum.`;
      } else {
        const top = goals[0];
        body = `Let's check in on your goal "${top.title}". You're at ${top.progress}% progress. ${
          top.progress > 50
            ? "You're making great strides! What's one thing that's working well?"
            : "The middle stretch is always the hardest. What's one small step you can take today?"
        }`;
      }
      break;
    }
    case "habit_encouragement": {
      const habits = ctx.recentHabits || [];
      if (habits.length === 0) {
        body = `Building habits is like building muscles — consistency matters more than intensity. What's one habit you'd like to start today?`;
      } else {
        const best = habits.reduce((a, b) => (a.streak > b.streak ? a : b), habits[0]);
        body = `Your "${best.name}" habit is on a ${best.streak}-day streak! That's impressive. Remember why you started — the person you're becoming is worth the effort.`;
      }
      break;
    }
    case "journal_reflection": {
      if (userMessage) {
        body = `Thank you for sharing that, ${userName}. I can hear the thoughtfulness in your words. A few things to reflect on:\n\n• What emotion comes up most strongly when you read back what you wrote?\n• Is there a pattern here you've noticed before?\n• What's one small action you could take based on this insight?\n\nSometimes the act of writing is itself the breakthrough.`;
      } else {
        body = `Journaling is a powerful tool for clarity. Try this prompt: "What's one thing I'm avoiding thinking about, and why?" Write for 5 minutes without stopping. You might surprise yourself.`;
      }
      break;
    }
    case "conversation_prep": {
      if (userMessage) {
        body = `I can help you prepare for that conversation. Here's a framework:\n\n1. **What's the outcome you want?** — Be specific about what a good result looks like.\n2. **What's the other person's perspective?** — Try to see it from their side.\n3. **What's the kindest truth?** — The best conversations blend honesty with empathy.\n\nWould you like to role-play the conversation? I can play the other person.`;
      } else {
        body = `Preparing for an important conversation? Try writing down:\n\n• The three key points you want to make\n• What you think the other person will say\n• What a win-win outcome looks like\n\nI can help you practice if you'd like.`;
      }
      break;
    }
    default:
      body = `I'm here to support you, ${userName}. What's on your mind today?`;
  }
  return `${greeting}\n\n${body}\n\n${closing}`;
}

// ── API Route Handlers ─────────────────────────────────────────────────────────

async function handleAPI(req: Request): Promise<Response | null> {
  const { pathname } = new URL(req.url);
  const method = req.method;

  try {
    // ── Auth: no cookie check needed for auth routes ──────────────────────────
    // POST /api/auth/signup
    if (pathname === "/api/auth/signup" && method === "POST") {
      const body = await req.json() as { email?: string; password?: string; name?: string };
      const { email, password, name } = body;
      if (!email || !password || !name) {
        return new Response(JSON.stringify({ error: "Email, password, and name are required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      if (password.length < 8) {
        return new Response(JSON.stringify({ error: "Password must be at least 8 characters" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const now = new Date().toISOString();
      const id = randomUUID();
      const passwordHash = await hashPassword(password);
      try {
        dbQuery(`INSERT INTO users (id, email, name, password_hash, created_at, updated_at) VALUES (${esc(id)}, ${esc(email)}, ${esc(name)}, ${esc(passwordHash)}, ${esc(now)}, ${esc(now)})`);
        dbQuery(`INSERT INTO profiles (user_id, goals, user_values, personality_traits, onboarding_completed) VALUES (${esc(id)}, '', '', '', 0)`);
        const token = signToken({ id, email, name });
        return new Response(JSON.stringify({ user: { id, email, name }, token }), { status: 201, headers: { "Content-Type": "application/json", "Set-Cookie": setAuthCookie(token) } });
      } catch (err: any) {
        const msg = err?.message || "";
        if (msg.includes("UNIQUE") || msg.includes("unique")) {
          return new Response(JSON.stringify({ error: "Email already registered" }), { status: 409, headers: { "Content-Type": "application/json" } });
        }
        throw err;
      }
    }

    // POST /api/auth/login
    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await req.json() as { email?: string; password?: string };
      const { email, password } = body;
      if (!email || !password) {
        return new Response(JSON.stringify({ error: "Email and password are required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const users = dbQuery<{ id: string; email: string; name: string; password_hash: string }>(`SELECT id, email, name, password_hash FROM users WHERE email = ${esc(email)}`);
      if (users.length === 0) {
        return new Response(JSON.stringify({ error: "Invalid email or password" }), { status: 401, headers: { "Content-Type": "application/json" } });
      }
      const user = users[0];
      const valid = await verifyPassword(password, user.password_hash);
      if (!valid) {
        return new Response(JSON.stringify({ error: "Invalid email or password" }), { status: 401, headers: { "Content-Type": "application/json" } });
      }
      const token = signToken({ id: user.id, email: user.email, name: user.name });
      return new Response(JSON.stringify({ user: { id: user.id, email: user.email, name: user.name }, token }), { status: 200, headers: { "Content-Type": "application/json", "Set-Cookie": setAuthCookie(token) } });
    }

    // POST /api/auth/logout
    if (pathname === "/api/auth/logout" && method === "POST") {
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json", "Set-Cookie": clearAuthCookie() } });
    }

    // GET /api/auth/me
    if (pathname === "/api/auth/me" && method === "GET") {
      const auth = getAuthUser(req);
      if (!auth) return new Response(JSON.stringify({ error: "Not authenticated" }), { status: 401, headers: { "Content-Type": "application/json" } });
      const users = dbQuery<{ id: string; email: string; name: string; created_at: string }>(`SELECT id, email, name, created_at FROM users WHERE id = ${esc(auth.id)}`);
      if (users.length === 0) return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ user: users[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // GET/PUT /api/users/profile
    if (pathname === "/api/users/profile") {
      const auth = getAuthUser(req);
      if (!auth) return new Response(JSON.stringify({ error: "Not authenticated" }), { status: 401, headers: { "Content-Type": "application/json" } });
      if (method === "GET") {
        const profiles = dbQuery<{ user_id: string; goals: string; values: string; personality_traits: string; onboarding_completed: number }>(`SELECT * FROM profiles WHERE user_id = ${esc(auth.id)}`);
        return new Response(JSON.stringify({ profile: profiles[0] || null }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (method === "PUT") {
        const body = await req.json() as Record<string, string>;
        const sets = Object.entries(body).filter(([k]) => k !== "user_id").map(([k, v]) => `${k} = ${esc(v)}`).join(", ");
        if (sets) dbQuery(`UPDATE profiles SET ${sets} WHERE user_id = ${esc(auth.id)}`);
        return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
    }

    // ── All module routes below require authentication ────────────────────────
    if (!pathname.startsWith("/api/")) {
      return null; // Not an API route
    }
    const auth = getAuthUser(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }
    const userId = auth.id;

    // ═══════════════════════════════════════════════════════════════════════════
    // JOURNAL ENTRIES
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/journal" && method === "GET") {
      const entries = dbQuery<{ id: string; content: string; mood: string; tags: string; created_at: string }>(
        `SELECT id, content, mood, tags, created_at FROM journal_entries WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      return new Response(JSON.stringify({ entries }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/journal" && method === "POST") {
      const body = await req.json() as { content?: string; mood?: string; tags?: string };
      if (!body.content) return new Response(JSON.stringify({ error: "Content is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO journal_entries (id, user_id, content, mood, tags, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.content)}, ${esc(body.mood || "")}, ${esc(body.tags || "")}, ${esc(now)})`);
      return new Response(JSON.stringify({ entry: { id, content: body.content, mood: body.mood || "", tags: body.tags || "", created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    const journalMatch = pathname.match(/^\/api\/journal\/([^/]+)$/);
    if (journalMatch && method === "GET") {
      const entryId = journalMatch[1];
      const entries = dbQuery<{ id: string; content: string; mood: string; tags: string; created_at: string }>(
        `SELECT id, content, mood, tags, created_at FROM journal_entries WHERE id = ${esc(entryId)} AND user_id = ${esc(userId)}`
      );
      if (entries.length === 0) return new Response(JSON.stringify({ error: "Entry not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ entry: entries[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (journalMatch && method === "DELETE") {
      dbQuery(`DELETE FROM journal_entries WHERE id = ${esc(journalMatch[1])} AND user_id = ${esc(userId)}`);
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // HABITS
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/habits" && method === "GET") {
      const today = new Date().toISOString().split("T")[0];
      const habits = dbQuery<{ id: string; name: string; description: string; frequency: string; streak: number; created_at: string }>(
        `SELECT id, name, description, frequency, streak, created_at FROM habits WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      const enriched = habits.map((h) => {
        const logs = dbQuery<{ completed: number }>(`SELECT completed FROM habit_logs WHERE habit_id = ${esc(h.id)} AND user_id = ${esc(userId)} AND date = ${esc(today)}`);
        return { ...h, completedToday: logs.length > 0 && logs[0].completed === 1 };
      });
      return new Response(JSON.stringify({ habits: enriched }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/habits" && method === "POST") {
      const body = await req.json() as { name?: string; description?: string; frequency?: string };
      if (!body.name) return new Response(JSON.stringify({ error: "Name is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO habits (id, user_id, name, description, frequency, streak, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.name)}, ${esc(body.description || "")}, ${esc(body.frequency || "daily")}, 0, ${esc(now)})`);
      return new Response(JSON.stringify({ habit: { id, name: body.name, description: body.description || "", frequency: body.frequency || "daily", streak: 0, created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    const habitLogMatch = pathname.match(/^\/api\/habits\/([^/]+)\/log$/);
    if (habitLogMatch && method === "POST") {
      const habitId = habitLogMatch[1];
      const today = new Date().toISOString().split("T")[0];
      dbQuery(`INSERT INTO habit_logs (id, user_id, habit_id, date, completed) VALUES (${esc(randomUUID())}, ${esc(userId)}, ${esc(habitId)}, ${esc(today)}, 1)`);
      // Calculate streak
      const logs = dbQuery<{ date: string }>(`SELECT date FROM habit_logs WHERE habit_id = ${esc(habitId)} AND user_id = ${esc(userId)} AND completed = 1 ORDER BY date DESC`);
      let streak = 0;
      const todayDate = new Date(today);
      for (const log of logs) {
        const logDate = new Date(log.date);
        const diff = Math.round((todayDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === streak) { streak++; continue; }
        if (diff > streak) break;
      }
      dbQuery(`UPDATE habits SET streak = ${streak} WHERE id = ${esc(habitId)}`);
      return new Response(JSON.stringify({ success: true, streak }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const habitStatsMatch = pathname.match(/^\/api\/habits\/([^/]+)\/stats$/);
    if (habitStatsMatch && method === "GET") {
      const logs = dbQuery<{ date: string; completed: number }>(`SELECT date, completed FROM habit_logs WHERE habit_id = ${esc(habitStatsMatch[1])} AND user_id = ${esc(userId)} ORDER BY date DESC LIMIT 30`);
      const habit = dbQuery<{ name: string; streak: number }>(`SELECT name, streak FROM habits WHERE id = ${esc(habitStatsMatch[1])} AND user_id = ${esc(userId)}`);
      return new Response(JSON.stringify({ stats: { habit: habit[0] || null, logs } }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // GOALS
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/goals" && method === "GET") {
      const goals = dbQuery<{ id: string; title: string; description: string; category: string; target_date: string; status: string; progress: number; created_at: string }>(
        `SELECT id, title, description, category, target_date, status, progress, created_at FROM goals WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      return new Response(JSON.stringify({ goals }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/goals" && method === "POST") {
      const body = await req.json() as { title?: string; description?: string; category?: string; target_date?: string };
      if (!body.title) return new Response(JSON.stringify({ error: "Title is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO goals (id, user_id, title, description, category, target_date, status, progress, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.title)}, ${esc(body.description || "")}, ${esc(body.category || "general")}, ${esc(body.target_date || "")}, 'active', 0, ${esc(now)})`);
      return new Response(JSON.stringify({ goal: { id, title: body.title, description: body.description || "", category: body.category || "general", target_date: body.target_date || "", status: "active", progress: 0, created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    const goalMatch = pathname.match(/^\/api\/goals\/([^/]+)$/);
    if (goalMatch && method === "PUT") {
      const body = await req.json() as { progress?: number; status?: string; title?: string; description?: string };
      const sets: string[] = [];
      if (body.progress !== undefined) sets.push(`progress = ${body.progress}`);
      if (body.status) sets.push(`status = ${esc(body.status)}`);
      if (body.title) sets.push(`title = ${esc(body.title)}`);
      if (body.description !== undefined) sets.push(`description = ${esc(body.description)}`);
      if (sets.length > 0) dbQuery(`UPDATE goals SET ${sets.join(", ")} WHERE id = ${esc(goalMatch[1])} AND user_id = ${esc(userId)}`);
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // COACHING
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/coaching/chat" && method === "POST") {
      const body = await req.json() as { message?: string; category?: CoachingCategory };
      const category = body.category || "goal_checkin";
      const user = dbQuery<{ name: string }>(`SELECT name FROM users WHERE id = ${esc(userId)}`);
      const userName = user.length > 0 ? user[0].name : "there";

      const recentHabits = dbQuery<{ name: string; streak: number }>(`SELECT name, streak FROM habits WHERE user_id = ${esc(userId)} ORDER BY streak DESC LIMIT 3`);
      const activeGoals = dbQuery<{ title: string; progress: number }>(`SELECT title, progress FROM goals WHERE user_id = ${esc(userId)} AND status = 'active' ORDER BY progress DESC LIMIT 3`);

      const response = generateCoachingResponse({ userName, category, userMessage: body.message, recentHabits, activeGoals });

      const sessionId = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO coaching_sessions (id, user_id, session_type, summary, insights, created_at) VALUES (${esc(sessionId)}, ${esc(userId)}, ${esc(category)}, ${esc(body.message || "")}, ${esc(response)}, ${esc(now)})`);

      return new Response(JSON.stringify({ response, sessionId }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/coaching/sessions" && method === "GET") {
      const sessions = dbQuery<{ id: string; session_type: string; summary: string; created_at: string }>(
        `SELECT id, session_type, summary, created_at FROM coaching_sessions WHERE user_id = ${esc(userId)} ORDER BY created_at DESC LIMIT 20`
      );
      return new Response(JSON.stringify({ sessions }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // FINANCE
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/finance/overview" && method === "GET") {
      const records = dbQuery<{ id: string; type: string; amount: number; category: string; date: string; notes: string }>(
        `SELECT id, type, amount, category, date, notes FROM financial_records WHERE user_id = ${esc(userId)} ORDER BY date DESC LIMIT 50`
      );
      const totalIncome = records.filter((r) => r.type === "income").reduce((sum, r) => sum + r.amount, 0);
      const totalExpenses = records.filter((r) => r.type === "expense").reduce((sum, r) => sum + r.amount, 0);
      const categories = [...new Set(records.map((r) => r.category).filter(Boolean))];
      const spendingByCategory = categories.map((cat) => ({
        category: cat,
        total: records.filter((r) => r.category === cat && r.type === "expense").reduce((sum, r) => sum + r.amount, 0),
      }));
      return new Response(JSON.stringify({
        overview: { totalIncome, totalExpenses, balance: totalIncome - totalExpenses, recordCount: records.length },
        spendingByCategory,
        recentTransactions: records.slice(0, 10),
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/finance/record" && method === "POST") {
      const body = await req.json() as { type?: string; amount?: number; category?: string; date?: string; notes?: string };
      if (!body.type || !body.amount) return new Response(JSON.stringify({ error: "Type and amount are required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO financial_records (id, user_id, type, amount, category, date, notes) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.type)}, ${body.amount}, ${esc(body.category || "")}, ${esc(body.date || now.split("T")[0])}, ${esc(body.notes || "")})`);
      return new Response(JSON.stringify({ record: { id, type: body.type, amount: body.amount, category: body.category || "", date: body.date || now.split("T")[0], notes: body.notes || "" } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // WELLNESS
    // ═══════════════════════════════════════════════════════════════════════════
    if (pathname === "/api/wellness/mood" && method === "GET") {
      const entries = dbQuery<{ id: string; mood: string; created_at: string }>(
        `SELECT id, mood, created_at FROM journal_entries WHERE user_id = ${esc(userId)} AND mood != '' ORDER BY created_at DESC LIMIT 30`
      );
      return new Response(JSON.stringify({ moods: entries }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/wellness/mood" && method === "POST") {
      const body = await req.json() as { mood?: string; content?: string };
      if (!body.mood) return new Response(JSON.stringify({ error: "Mood is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(`INSERT INTO journal_entries (id, user_id, content, mood, tags, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.content || "")}, ${esc(body.mood)}, 'mood', ${esc(now)})`);
      return new Response(JSON.stringify({ mood: { id, mood: body.mood, content: body.content || "", created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    return null; // Not an API route we handle
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Internal server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}

// Free PORT regardless of which user owns the current listener. lsof runs under
// sudo so it can see (and the kill can signal) a process owned by another user;
// the loop waits for the socket to actually release before we bind.
const freePort =
  `for _ in $(seq 1 25); do ` +
  `pids=$(lsof -t -iTCP:${String(PORT)} -sTCP:LISTEN 2>/dev/null || true); ` +
  `if [ -z "$pids" ]; then exit 0; fi; ` +
  `kill $pids 2>/dev/null || true; sleep 0.2; ` +
  `done`;

// Take over the port, re-freeing and retrying if another publish grabbed it in the
// gap between freeing and binding (last publish wins). Bun.serve throws EADDRINUSE
// synchronously, so without this a raced publish would die while the shell already
// reported success.
for (let attempt = 1; ; attempt++) {
  await Bun.$`sudo sh -c ${freePort}`.quiet().nothrow();
  try {
    Bun.serve({
      port: PORT,
      hostname: HOST,
      async fetch(req) {
        const apiRes = await handleAPI(req);
        if (apiRes) return apiRes;
        const { pathname } = new URL(req.url);
        if (pathname !== "/") {
          const file = Bun.file(CLIENT_DIR + pathname);
          if (await file.exists()) return new Response(file);
        }
        return (
          handler as { fetch: (r: Request) => Response | Promise<Response> }
        ).fetch(req);
      },
    });
    break;
  } catch (err) {
    if (attempt >= 10) throw err;
    await Bun.sleep(200);
  }
}

console.log(`team-site serving on http://${HOST}:${String(PORT)}`);