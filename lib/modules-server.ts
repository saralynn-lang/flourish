// ── Template-based AI Coaching Engine ─────────────────────────────────────────

type CoachingCategory = "goal_checkin" | "habit_encouragement" | "journal_reflection" | "conversation_prep";

interface CoachingContext {
  userName: string;
  category: CoachingCategory;
  userMessage?: string;
  recentHabits?: { name: string; streak: number }[];
  activeGoals?: { title: string; progress: number }[];
  recentMood?: string;
}

function generateCoachingResponse(context: CoachingContext): string {
  const { userName, category, userMessage } = context;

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
      const goals = context.activeGoals || [];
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
      const habits = context.recentHabits || [];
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

// ── Auth Helper ────────────────────────────────────────────────────────────────

function getAuthUser(req: Request): { id: string; email: string; name: string } | null {
  const { verifyToken } = require("./src/lib/auth.ts") as typeof import("./src/lib/auth.ts");
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/flourish_token=([^;]+)/);
  if (!match) return null;
  return verifyToken(match[1]);
}

// ── Module API Route Handlers ──────────────────────────────────────────────────

async function handleModuleAPI(req: Request): Promise<Response | null> {
  const { pathname } = new URL(req.url);
  const method = req.method;

  const auth = getAuthUser(req);
  if (!auth && pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/")) {
    return new Response(JSON.stringify({ error: "Not authenticated" }), { status: 401, headers: { "Content-Type": "application/json" } });
  }

  const userId = auth?.id || "";

  try {
    // ═══════════════════════════════════════════════
    // JOURNAL ENTRIES
    // ═══════════════════════════════════════════════
    if (pathname === "/api/journal" && method === "GET") {
      const entries = dbQuery<{ id: string; content: string; mood: string; tags: string; created_at: string }>(
        `SELECT id, content, mood, tags, created_at FROM journal_entries WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      return new Response(JSON.stringify({ entries }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/journal" && method === "POST") {
      const body = await req.json() as { content?: string; mood?: string; tags?: string };
      if (!body.content) {
        return new Response(JSON.stringify({ error: "Content is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO journal_entries (id, user_id, content, mood, tags, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.content)}, ${esc(body.mood || "")}, ${esc(body.tags || "")}, ${esc(now)})`
      );
      return new Response(JSON.stringify({ entry: { id, content: body.content, mood: body.mood || "", tags: body.tags || "", created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    // GET /api/journal/:id
    const journalMatch = pathname.match(/^\/api\/journal\/([^/]+)$/);
    if (journalMatch && method === "GET") {
      const entryId = journalMatch[1];
      const entries = dbQuery<{ id: string; content: string; mood: string; tags: string; created_at: string }>(
        `SELECT id, content, mood, tags, created_at FROM journal_entries WHERE id = ${esc(entryId)} AND user_id = ${esc(userId)}`
      );
      if (entries.length === 0) {
        return new Response(JSON.stringify({ error: "Entry not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ entry: entries[0] }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (journalMatch && method === "DELETE") {
      const entryId = journalMatch[1];
      dbQuery(`DELETE FROM journal_entries WHERE id = ${esc(entryId)} AND user_id = ${esc(userId)}`);
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════
    // HABITS
    // ═══════════════════════════════════════════════
    if (pathname === "/api/habits" && method === "GET") {
      const today = new Date().toISOString().split("T")[0];
      const habits = dbQuery<{ id: string; name: string; description: string; frequency: string; streak: number; created_at: string }>(
        `SELECT id, name, description, frequency, streak, created_at FROM habits WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      // Enrich with today's completion status
      const enriched = habits.map((h) => {
        const logs = dbQuery<{ completed: number }>(
          `SELECT completed FROM habit_logs WHERE habit_id = ${esc(h.id)} AND user_id = ${esc(userId)} AND date = ${esc(today)}`
        );
        return { ...h, completedToday: logs.length > 0 && logs[0].completed === 1 };
      });
      return new Response(JSON.stringify({ habits: enriched }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/habits" && method === "POST") {
      const body = await req.json() as { name?: string; description?: string; frequency?: string };
      if (!body.name) {
        return new Response(JSON.stringify({ error: "Name is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO habits (id, user_id, name, description, frequency, streak, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.name)}, ${esc(body.description || "")}, ${esc(body.frequency || "daily")}, 0, ${esc(now)})`
      );
      return new Response(JSON.stringify({ habit: { id, name: body.name, description: body.description || "", frequency: body.frequency || "daily", streak: 0, created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    // POST /api/habits/:id/log
    const habitLogMatch = pathname.match(/^\/api\/habits\/([^/]+)\/log$/);
    if (habitLogMatch && method === "POST") {
      const habitId = habitLogMatch[1];
      const today = new Date().toISOString().split("T")[0];
      const id = randomUUID();
      dbQuery(
        `INSERT INTO habit_logs (id, habit_id, user_id, date, completed) VALUES (${esc(id)}, ${esc(habitId)}, ${esc(userId)}, ${esc(today)}, 1)`
      );
      // Update streak
      const logs = dbQuery<{ date: string }>(
        `SELECT date FROM habit_logs WHERE habit_id = ${esc(habitId)} AND user_id = ${esc(userId)} AND completed = 1 ORDER BY date DESC`
      );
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

    // GET /api/habits/:id/stats
    const habitStatsMatch = pathname.match(/^\/api\/habits\/([^/]+)\/stats$/);
    if (habitStatsMatch && method === "GET") {
      const habitId = habitStatsMatch[1];
      const logs = dbQuery<{ date: string; completed: number }>(
        `SELECT date, completed FROM habit_logs WHERE habit_id = ${esc(habitId)} AND user_id = ${esc(userId)} ORDER BY date DESC LIMIT 30`
      );
      const habit = dbQuery<{ name: string; streak: number }>(
        `SELECT name, streak FROM habits WHERE id = ${esc(habitId)} AND user_id = ${esc(userId)}`
      );
      return new Response(JSON.stringify({ stats: { habit: habit[0] || null, logs } }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════
    // GOALS
    // ═══════════════════════════════════════════════
    if (pathname === "/api/goals" && method === "GET") {
      const goals = dbQuery<{ id: string; title: string; description: string; category: string; target_date: string; status: string; progress: number; created_at: string }>(
        `SELECT id, title, description, category, target_date, status, progress, created_at FROM goals WHERE user_id = ${esc(userId)} ORDER BY created_at DESC`
      );
      return new Response(JSON.stringify({ goals }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/goals" && method === "POST") {
      const body = await req.json() as { title?: string; description?: string; category?: string; target_date?: string };
      if (!body.title) {
        return new Response(JSON.stringify({ error: "Title is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO goals (id, user_id, title, description, category, target_date, status, progress, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.title)}, ${esc(body.description || "")}, ${esc(body.category || "general")}, ${esc(body.target_date || "")}, 'active', 0, ${esc(now)})`
      );
      return new Response(JSON.stringify({ goal: { id, title: body.title, description: body.description || "", category: body.category || "general", target_date: body.target_date || "", status: "active", progress: 0, created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    // PUT /api/goals/:id
    const goalUpdateMatch = pathname.match(/^\/api\/goals\/([^/]+)$/);
    if (goalUpdateMatch && method === "PUT") {
      const goalId = goalUpdateMatch[1];
      const body = await req.json() as { progress?: number; status?: string; title?: string; description?: string };
      const sets: string[] = [];
      if (body.progress !== undefined) sets.push(`progress = ${body.progress}`);
      if (body.status) sets.push(`status = ${esc(body.status)}`);
      if (body.title) sets.push(`title = ${esc(body.title)}`);
      if (body.description !== undefined) sets.push(`description = ${esc(body.description)}`);
      if (sets.length > 0) {
        dbQuery(`UPDATE goals SET ${sets.join(", ")} WHERE id = ${esc(goalId)} AND user_id = ${esc(userId)}`);
      }
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════
    // COACHING
    // ═══════════════════════════════════════════════
    if (pathname === "/api/coaching/chat" && method === "POST") {
      const body = await req.json() as { message?: string; category?: CoachingCategory };
      const category = body.category || "goal_checkin";
      const user = dbQuery<{ name: string }>(`SELECT name FROM users WHERE id = ${esc(userId)}`);
      const userName = user.length > 0 ? user[0].name : "there";

      // Fetch context for personalized coaching
      const recentHabits = dbQuery<{ name: string; streak: number }>(
        `SELECT name, streak FROM habits WHERE user_id = ${esc(userId)} ORDER BY streak DESC LIMIT 3`
      );
      const activeGoals = dbQuery<{ title: string; progress: number }>(
        `SELECT title, progress FROM goals WHERE user_id = ${esc(userId)} AND status = 'active' ORDER BY progress DESC LIMIT 3`
      );

      const response = generateCoachingResponse({
        userName,
        category,
        userMessage: body.message,
        recentHabits,
        activeGoals,
      });

      // Store the session
      const sessionId = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO coaching_sessions (id, user_id, session_type, summary, insights, created_at) VALUES (${esc(sessionId)}, ${esc(userId)}, ${esc(category)}, ${esc(body.message || "")}, ${esc(response)}, ${esc(now)})`
      );

      return new Response(JSON.stringify({ response, sessionId }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/coaching/sessions" && method === "GET") {
      const sessions = dbQuery<{ id: string; session_type: string; summary: string; created_at: string }>(
        `SELECT id, session_type, summary, created_at FROM coaching_sessions WHERE user_id = ${esc(userId)} ORDER BY created_at DESC LIMIT 20`
      );
      return new Response(JSON.stringify({ sessions }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════
    // FINANCE
    // ═══════════════════════════════════════════════
    if (pathname === "/api/finance/overview" && method === "GET") {
      const records = dbQuery<{ id: string; type: string; amount: number; category: string; date: string; notes: string }>(
        `SELECT id, type, amount, category, date, notes FROM financial_records WHERE user_id = ${esc(userId)} ORDER BY date DESC LIMIT 50`
      );
      const totalIncome = records.filter((r) => r.type === "income").reduce((sum, r) => sum + r.amount, 0);
      const totalExpenses = records.filter((r) => r.type === "expense").reduce((sum, r) => sum + r.amount, 0);
      const categories = [...new Set(records.map((r) => r.category))].filter(Boolean);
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
      if (!body.type || !body.amount) {
        return new Response(JSON.stringify({ error: "Type and amount are required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO financial_records (id, user_id, type, amount, category, date, notes) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.type)}, ${body.amount}, ${esc(body.category || "")}, ${esc(body.date || now.split("T")[0])}, ${esc(body.notes || "")})`
      );
      return new Response(JSON.stringify({ record: { id, type: body.type, amount: body.amount, category: body.category || "", date: body.date || now.split("T")[0], notes: body.notes || "" } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    // ═══════════════════════════════════════════════
    // WELLNESS
    // ═══════════════════════════════════════════════
    if (pathname === "/api/wellness/mood" && method === "GET") {
      const entries = dbQuery<{ id: string; mood: string; content: string; created_at: string }>(
        `SELECT id, mood, content, created_at FROM journal_entries WHERE user_id = ${esc(userId)} AND mood != '' ORDER BY created_at DESC LIMIT 30`
      );
      return new Response(JSON.stringify({ moods: entries.map((e) => ({ id: e.id, mood: e.mood, created_at: e.created_at })) }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/wellness/mood" && method === "POST") {
      const body = await req.json() as { mood?: string; content?: string };
      if (!body.mood) {
        return new Response(JSON.stringify({ error: "Mood is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
      }
      const id = randomUUID();
      const now = new Date().toISOString();
      dbQuery(
        `INSERT INTO journal_entries (id, user_id, content, mood, tags, created_at) VALUES (${esc(id)}, ${esc(userId)}, ${esc(body.content || "")}, ${esc(body.mood)}, 'mood', ${esc(now)})`
      );
      return new Response(JSON.stringify({ mood: { id, mood: body.mood, content: body.content || "", created_at: now } }), { status: 201, headers: { "Content-Type": "application/json" } });
    }

    return null; // Not a module API route
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Internal server error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}