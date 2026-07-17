import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { readFile } from "node:fs/promises";
import { useState, useEffect, useCallback } from "react";

// ── Server functions ──────────────────────────────────────────────────────

const getBusinessName = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const cfg = JSON.parse(await readFile("site.json", "utf8")) as { businessName?: string };
    return cfg.businessName?.trim() ?? "";
  } catch {
    return "";
  }
});

const subscribeToWaitlist = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const email = typeof data === "object" && data !== null && "email" in data
      ? String((data as { email: unknown }).email).trim().toLowerCase()
      : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Please provide a valid email address.");
    }
    return { email };
  })
  .handler(async ({ data }) => {
    const { email } = data;
    try {
      const { sql } = await import("~/db");
      const existing = await sql()`SELECT id FROM waitlist WHERE email = ${email}`;
      if (existing.length > 0) {
        return { success: true, message: "You're already on the list!" };
      }
      await sql()`INSERT INTO waitlist (email) VALUES (${email})`;
      return { success: true, message: "You're on the list! We'll be in touch soon." };
    } catch (err) {
      console.error("Waitlist signup error:", err);
      throw new Error("Something went wrong. Please try again.");
    }
  });

export const Route = createFileRoute("/")({
  loader: () => getBusinessName(),
  component: Home,
});

// ── Module color map ──────────────────────────────────────────────────────

const moduleColors: Record<string, { bg: string; text: string; border: string }> = {
  "Life Coaching":    { bg: "bg-[#4A9E7B]/10", text: "text-[#4A9E7B]", border: "border-[#4A9E7B]" },
  "Career":           { bg: "bg-[#5B6FB8]/10", text: "text-[#5B6FB8]", border: "border-[#5B6FB8]" },
  "Communication":    { bg: "bg-[#D4726A]/10", text: "text-[#D4726A]", border: "border-[#D4726A]" },
  "Habits":           { bg: "bg-[#D4933C]/10", text: "text-[#D4933C]", border: "border-[#D4933C]" },
  "Journaling":       { bg: "bg-[#4A9E9E]/10", text: "text-[#4A9E9E]", border: "border-[#4A9E9E]" },
  "Goals":            { bg: "bg-[#8B6BAE]/10", text: "text-[#8B6BAE]", border: "border-[#8B6BAE]" },
  "Finance":          { bg: "bg-[#3D8B5E]/10", text: "text-[#3D8B5E]", border: "border-[#3D8B5E]" },
  "Wellness":         { bg: "bg-[#C4728C]/10", text: "text-[#C4728C]", border: "border-[#C4728C]" },
};

// ── Module feature data ───────────────────────────────────────────────────

const modules = [
  { name: "Life Coaching", desc: "Personalized guidance, always available", emoji: "🧠" },
  { name: "Career", desc: "Navigate your professional journey", emoji: "💼" },
  { name: "Communication", desc: "Prepare for every conversation", emoji: "💬" },
  { name: "Habits", desc: "Build routines that stick", emoji: "✅" },
  { name: "Journaling", desc: "Reflect, process, grow", emoji: "📓" },
  { name: "Goals", desc: "Set, track, and achieve", emoji: "🎯" },
  { name: "Finance", desc: "Understand your money patterns", emoji: "💰" },
  { name: "Wellness", desc: "Track mood, sleep, and balance", emoji: "🧘" },
];

// ── FAQ data ──────────────────────────────────────────────────────────────

const faqs = [
  { q: "What makes Flourish different from other coaching apps?", a: "Flourish isn't just another app — it's an operating system for your life. Instead of juggling Notion, habit trackers, journaling apps, and budgeting tools, Flourish brings all eight pillars of personal growth into one AI-powered platform that learns your patterns and adapts to you." },
  { q: "Is my data private and secure?", a: "Absolutely. Your data is encrypted at rest and in transit using 256-bit encryption. We never sell your data, and you can export or delete everything at any time. Privacy is a core design principle, not an afterthought." },
  { q: "How does the AI learn about me?", a: "Flourish builds a personal model based on your goals, habits, journal entries, mood patterns, and interactions. The more you use it, the more personalized your coaching becomes. You're always in control of what data the AI can access." },
  { q: "Can I use Flourish with my therapist or coach?", a: "Yes! Flourish complements professional support beautifully. You can export summaries, share progress data, and use insights from Flourish to have more productive sessions with your human coach or therapist." },
  { q: "What happens during the free trial?", a: "You get full access to all Core features for 14 days — no credit card required. Explore coaching, habit tracking, journaling, and goal setting at your own pace. If you love it, pick a plan. If not, no hard feelings." },
  { q: "Do I need to use all 8 modules?", a: "Not at all. Flourish is modular by design. Start with the areas that matter most to you — say, habits and journaling — and add more modules as you go. The AI adapts to whatever combination you choose." },
  { q: "Is there a mobile app?", a: "Flourish is a progressive web app (PWA) — it works beautifully on mobile browsers and can be installed to your home screen. A native mobile app is on our roadmap for later this year." },
  { q: "Can I export my data?", a: "Yes. You can export all your data — journal entries, habit history, goals, mood data — as JSON or CSV at any time. Your data belongs to you." },
];

// ── Scroll animation hook ─────────────────────────────────────────────────

function useScrollAnimation() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".animate-on-scroll").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ── Nav scroll effect hook ────────────────────────────────────────────────

function useNavScroll() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return scrolled;
}

// ── Main component ────────────────────────────────────────────────────────

function Home() {
  const businessName = Route.useLoaderData();
  const scrolled = useNavScroll();
  const [email, setEmail] = useState("");
  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [formMessage, setFormMessage] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useScrollAnimation();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormStatus("submitting");
      setFormMessage("");
      try {
        const result = await subscribeToWaitlist({ data: { email } });
        setFormStatus("success");
        setFormMessage(result.message);
        setEmail("");
      } catch (err) {
        setFormStatus("error");
        setFormMessage(err instanceof Error ? err.message : "Something went wrong.");
      }
    },
    [email]
  );

  return (
    <div className="min-h-dvh font-body">
      {/* ── Nav ──────────────────────────────────────────────────── */}
      <nav
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-secondary-200 bg-secondary-50/90 backdrop-blur-md shadow-sm dark:border-secondary-700 dark:bg-secondary-900/90"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-2">
            <img src="/logo-wordmark.png" alt="Flourish" className="h-7 w-auto" />
          </a>
          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#features" className="text-secondary-600 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200 transition-colors">Features</a>
            <a href="#modules" className="text-secondary-600 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200 transition-colors">Modules</a>
            <a href="#pricing" className="text-secondary-600 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200 transition-colors">Pricing</a>
            <a href="#faq" className="text-secondary-600 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200 transition-colors">FAQ</a>
            <a href="#cta" className="rounded-full bg-primary-500 px-5 py-2 text-white hover:bg-primary-600 transition-colors">Start Free Trial</a>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-6 pt-[72px]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-secondary-50 via-white to-white dark:from-secondary-900 dark:via-secondary-900 dark:to-secondary-800" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_35%,rgba(27,94,59,0.06),transparent_60%)] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_35%,rgba(27,94,59,0.12),transparent_60%)]" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="animate-fade-in-up font-display text-5xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-6xl lg:text-7xl">
            Your life,{" "}
            <span className="text-primary-500 dark:text-primary-300">flourishing</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-xl animate-fade-in-up-delayed text-lg leading-relaxed text-secondary-500 dark:text-secondary-400 sm:text-xl">
            One AI coach for your life, career, and growth. Replace a dozen apps with a single, intelligent companion.
          </p>
          <div className="mt-10 flex animate-fade-in-up-delayed-more flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a href="#cta" className="inline-flex items-center gap-2 rounded-full bg-primary-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-primary-500/20 hover:bg-primary-600 transition-all hover:shadow-xl">
              Start Free Trial
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
            <a href="#how-it-works" className="inline-flex items-center gap-2 rounded-full border border-secondary-300 bg-white px-8 py-3.5 text-base font-semibold text-secondary-700 hover:bg-secondary-50 transition-colors dark:border-secondary-600 dark:bg-secondary-800 dark:text-secondary-200 dark:hover:bg-secondary-700">
              See how it works
            </a>
          </div>
          <p className="mt-8 animate-fade-in-up-delayed-more text-sm text-secondary-400 dark:text-secondary-500">
            Free 14-day trial &middot; No credit card required
          </p>
        </div>

        {/* Dashboard preview placeholder */}
        <div className="relative z-10 mx-auto mt-16 max-w-4xl animate-fade-in-up-delayed-more px-4">
          <div className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-xl dark:border-secondary-700 dark:bg-secondary-800 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-400 uppercase tracking-widest">Good morning</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Here's your day at a glance</h2>
              </div>
              <div className="flex gap-3">
                <div className="rounded-xl bg-[#D4933C]/10 px-4 py-2 text-center">
                  <p className="text-xs text-secondary-400">Mood</p>
                  <p className="font-display text-xl font-semibold text-[#D4933C]">😊</p>
                </div>
                <div className="rounded-xl bg-primary-50 px-4 py-2 text-center dark:bg-primary-900/30">
                  <p className="text-xs text-secondary-400">Habits</p>
                  <p className="font-display text-xl font-semibold text-primary-500 dark:text-primary-300">3/5</p>
                </div>
                <div className="rounded-xl bg-[#5B6FB8]/10 px-4 py-2 text-center">
                  <p className="text-xs text-secondary-400">Focus</p>
                  <p className="font-display text-xl font-semibold text-[#5B6FB8]">42<span className="text-sm">min</span></p>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {modules.slice(0, 4).map((m) => {
                const c = moduleColors[m.name];
                return (
                  <div key={m.name} className={`rounded-xl border-l-[3px] ${c.border} bg-secondary-100/70 p-3 dark:bg-secondary-800/70`}>
                    <p className="text-lg">{m.emoji}</p>
                    <p className="mt-1 text-xs font-medium text-secondary-600 dark:text-secondary-300">{m.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-fade-in">
          <div className="flex flex-col items-center gap-2 text-secondary-400 dark:text-secondary-500">
            <span className="text-xs font-medium uppercase tracking-widest">Scroll</span>
            <svg className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── Value Prop ───────────────────────────────────────────── */}
      <section id="features" className="relative bg-white py-24 dark:bg-secondary-900 sm:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 md:grid-cols-3">
            {[
              { icon: "🧠", title: "All-in-One OS", desc: "Journaling, habits, goals, coaching — in one beautiful interface. Stop context-switching between a dozen apps." },
              { icon: "🤖", title: "AI That Knows You", desc: "Learns your patterns, values, and goals. Gets smarter every day and adapts to how you work and think." },
              { icon: "✨", title: "Premium Experience", desc: "Thoughtfully designed with warm aesthetics. Dark mode. Private by default. Built for people who care about craft." },
            ].map((vp) => (
              <div key={vp.title} className="animate-on-scroll text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100 text-2xl dark:bg-secondary-800">
                  {vp.icon}
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-secondary-700 dark:text-secondary-200">{vp.title}</h3>
                <p className="mt-3 text-secondary-500 dark:text-secondary-400">{vp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Module Showcase ──────────────────────────────────────── */}
      <section id="modules" className="relative bg-secondary-50 py-24 dark:bg-secondary-800/50 sm:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="animate-on-scroll mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-300">Modules</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-4xl">
              Everything you need, all in one place
            </h2>
          </div>
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((m, i) => {
              const c = moduleColors[m.name];
              return (
                <div
                  key={m.name}
                  className={`animate-on-scroll group rounded-2xl border border-secondary-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-l-[3px] hover:shadow-lg dark:border-secondary-700 dark:bg-secondary-800 ${c.border} hover:${c.border}`}
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <h3 className="mt-3 font-display text-base font-semibold text-secondary-700 dark:text-secondary-200">{m.name}</h3>
                  <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">{m.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────── */}
      <section id="how-it-works" className="relative bg-white py-24 dark:bg-secondary-900 sm:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="animate-on-scroll mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-300">How It Works</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-4xl">
              Three steps to flourishing
            </h2>
          </div>
          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {[
              { n: "1", title: "Sign Up in Seconds", desc: "Connect your calendar, set your goals, pick your focus areas. We'll have you set up before your coffee gets cold." },
              { n: "2", title: "AI Learns About You", desc: "Your coach adapts to your patterns, tone, and priorities. The more you use Flourish, the smarter it gets." },
              { n: "3", title: "Watch Yourself Flourish", desc: "Build habits, hit goals, and see your life score climb. Real progress, beautifully visualized." },
            ].map((step) => (
              <div key={step.n} className="animate-on-scroll relative text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100 font-display text-4xl font-bold text-primary-300 dark:bg-primary-900/30 dark:text-primary-500">
                  {step.n}
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold text-secondary-700 dark:text-secondary-200">{step.title}</h3>
                <p className="mt-3 text-secondary-500 dark:text-secondary-400">{step.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 hidden lg:flex justify-center">
            <div className="flex items-center gap-2">
              <div className="h-0.5 w-24 bg-gradient-to-r from-transparent to-secondary-300 dark:to-secondary-600" />
              <div className="h-0.5 w-24 bg-secondary-300 dark:bg-secondary-600" />
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-white text-sm">→</div>
              <div className="h-0.5 w-24 bg-secondary-300 dark:bg-secondary-600" />
              <div className="h-0.5 w-24 bg-gradient-to-l from-transparent to-secondary-300 dark:to-secondary-600" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────── */}
      <section className="relative bg-secondary-50 py-24 dark:bg-secondary-800/50 sm:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="animate-on-scroll mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-300">Testimonials</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-4xl">
              Loved by early users
            </h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              { quote: "Flourish replaced Notion, Habitica, and my journal. It's the OS my brain always needed.", name: "Sarah K.", role: "Product Designer", initials: "SK" },
              { quote: "The AI coaching genuinely feels personal. It called me out on a pattern I didn't even notice.", name: "Marcus T.", role: "Engineering Manager", initials: "MT" },
              { quote: "My life score went from 52 to 78 in three months. The data doesn't lie.", name: "Priya R.", role: "Startup Founder", initials: "PR" },
            ].map((t) => (
              <div key={t.name} className="animate-on-scroll rounded-2xl border border-secondary-200 bg-white p-6 dark:border-secondary-700 dark:bg-secondary-800">
                <div className="flex gap-0.5 text-accent-500">
                  {"★★★★★".split("").map((s, i) => <span key={i}>{s}</span>)}
                </div>
                <blockquote className="mt-4 text-secondary-600 dark:text-secondary-300 italic leading-relaxed">"{t.quote}"</blockquote>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-600 dark:bg-primary-900/30 dark:text-primary-300">{t.initials}</div>
                  <div>
                    <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">{t.name}</p>
                    <p className="text-xs text-secondary-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────── */}
      <section id="pricing" className="relative bg-white py-24 dark:bg-secondary-900 sm:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="animate-on-scroll mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-300">Pricing</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-4xl">
              Start free, upgrade when you're ready
            </h2>
            <p className="mt-4 text-lg text-secondary-500 dark:text-secondary-400">
              No credit card required. No hidden fees.
            </p>
          </div>
          <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:max-w-3xl lg:mx-auto">
            {/* Free */}
            <div className="animate-on-scroll rounded-2xl border border-secondary-200 bg-white p-8 shadow-sm dark:border-secondary-700 dark:bg-secondary-800">
              <h3 className="font-display text-xl font-semibold text-secondary-700 dark:text-secondary-200">Free</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-secondary-700 dark:text-secondary-200">$0</span>
                <span className="text-secondary-400">/forever</span>
              </div>
              <p className="mt-3 text-sm text-secondary-500">Get started with the basics.</p>
              <ul className="mt-6 space-y-3">
                {["Journaling & Mood Tracking", "Habit Builder", "Goal Setting", "Mood Calendar"].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-secondary-600 dark:text-secondary-300">
                    <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-secondary-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <a href="/signup" className="mt-8 flex w-full items-center justify-center rounded-full border border-secondary-300 bg-white px-6 py-3 text-sm font-semibold text-secondary-700 hover:bg-secondary-50 transition-colors dark:border-secondary-600 dark:bg-secondary-800 dark:text-secondary-200 dark:hover:bg-secondary-700">
                Get Started Free
              </a>
            </div>

            {/* Premium */}
            <div className="animate-on-scroll relative rounded-2xl border-2 border-primary-300 bg-white p-8 shadow-lg dark:bg-secondary-800">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-accent-500 px-4 py-1 text-xs font-semibold text-white">RECOMMENDED</div>
              <h3 className="font-display text-xl font-semibold text-secondary-700 dark:text-secondary-200">Premium</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-secondary-700 dark:text-secondary-200">$29</span>
                <span className="text-secondary-400">/year</span>
              </div>
              <p className="mt-3 text-sm text-secondary-500">Everything in one place. About $2.42/month.</p>
              <ul className="mt-6 space-y-3">
                {["Everything in Free", "AI Life & Career Coach", "Communication Coach", "Financial Planning", "Advanced Analytics", "Priority AI Responses"].map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-secondary-600 dark:text-secondary-300">
                    <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="https://buy.stripe.com/6oU8wPdWMdla6tngHx5AQ02"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex w-full items-center justify-center rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-500/20 hover:bg-primary-600 transition-all"
              >
                Buy Premium — $29/year
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section id="faq" className="relative bg-secondary-50 py-24 dark:bg-secondary-800/50 sm:py-32">
        <div className="mx-auto max-w-3xl px-6">
          <div className="animate-on-scroll mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary-500 dark:text-primary-300">FAQ</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-secondary-700 dark:text-secondary-200 sm:text-4xl">
              Got questions?
            </h2>
          </div>
          <div className="mt-12 divide-y divide-secondary-200 dark:divide-secondary-700">
            {faqs.map((faq, i) => (
              <div key={i} className="animate-on-scroll py-5">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">{faq.q}</span>
                  <svg
                    className={`h-5 w-5 flex-shrink-0 text-secondary-400 transition-transform duration-250 ${openFaq === i ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-250 ease-out ${
                    openFaq === i ? "mt-3 max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="text-secondary-500 dark:text-secondary-400">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────── */}
      <section id="cta" className="relative bg-gradient-to-r from-primary-600 to-primary-800 py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_50%,rgba(255,255,255,0.08),transparent_60%)]" />
        <div className="relative mx-auto max-w-2xl px-6 text-center">
          <h2 className="animate-on-scroll font-display text-3xl font-bold text-white sm:text-4xl">Ready to flourish?</h2>
          <p className="animate-on-scroll mt-4 text-lg text-primary-100">Start your free 14-day trial. No credit card required.</p>
          <div className="animate-on-scroll mx-auto mt-8 max-w-md">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 rounded-full border-0 bg-white/15 px-5 py-3.5 text-sm text-white placeholder-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <button
                type="submit"
                disabled={formStatus === "submitting"}
                className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-primary-700 shadow-md hover:bg-primary-50 transition-all disabled:opacity-60"
              >
                {formStatus === "submitting" ? "Joining…" : "Start Free Trial"}
              </button>
            </form>
            {formStatus === "success" && <p className="mt-3 text-sm font-medium text-green-200">✓ {formMessage}</p>}
            {formStatus === "error" && <p className="mt-3 text-sm font-medium text-red-200">{formMessage}</p>}
          </div>
          <div className="animate-on-scroll mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-primary-200">
            <span>🔒 No credit card</span>
            <span className="hidden sm:inline">·</span>
            <span>Cancel anytime</span>
            <span className="hidden sm:inline">·</span>
            <span>256-bit encryption</span>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="bg-secondary-900 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Brand */}
            <div>
              <img src="/logo-wordmark.png" alt="Flourish" className="h-6 w-auto brightness-0 invert" />
              <p className="mt-3 text-sm text-secondary-400">Your AI life and career OS.</p>
            </div>
            {/* Product */}
            <div>
              <h4 className="text-sm font-semibold text-secondary-300">Product</h4>
              <ul className="mt-3 space-y-2">
                {["Features", "Modules", "Pricing", "Changelog"].map((l) => (
                  <li key={l}><a href="#" className="text-sm text-secondary-400 hover:text-secondary-200 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            {/* Company */}
            <div>
              <h4 className="text-sm font-semibold text-secondary-300">Company</h4>
              <ul className="mt-3 space-y-2">
                {["About", "Blog", "Careers", "Press"].map((l) => (
                  <li key={l}><a href="#" className="text-sm text-secondary-400 hover:text-secondary-200 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            {/* Legal */}
            <div>
              <h4 className="text-sm font-semibold text-secondary-300">Legal</h4>
              <ul className="mt-3 space-y-2">
                {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((l) => (
                  <li key={l}><a href="#" className="text-sm text-secondary-400 hover:text-secondary-200 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-secondary-800 pt-8 sm:flex-row">
            <p className="text-sm text-secondary-500">&copy; {new Date().getFullYear()} {businessName || "Flourish"}. All rights reserved.</p>
            <p className="text-sm text-secondary-500">Made with ❤️</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
