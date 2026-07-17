import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/app/finance")({ component: FinancePage });

interface Transaction { id: string; type: string; amount: number; category: string; date: string; notes: string }
interface Overview { totalIncome: number; totalExpenses: number; balance: number; recordCount: number }
interface SpendingCategory { category: string; total: number }

const fmt = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(n);

export default function FinancePage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [spending, setSpending] = useState<SpendingCategory[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: "expense", amount: "", category: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/finance/overview", { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setOverview(data.overview);
        setSpending(data.spendingByCategory);
        setTransactions(data.recentTransactions);
      } else setError(data.error || "Failed to load");
    } catch { setError("Could not connect"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const addRecord = async () => {
    if (!form.amount) return;
    setSaving(true);
    try {
      const res = await fetch("/api/finance/record", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
        body: JSON.stringify({ type: form.type, amount: parseFloat(form.amount), category: form.category, notes: form.notes }),
      });
      if (res.ok) {
        setShowAdd(false); setForm({ type: "expense", amount: "", category: "", notes: "" });
        fetchData();
      }
    } catch { setError("Failed to add record"); }
    finally { setSaving(false); }
  };

  const catColors = ["#3D8B5E", "#D4726A", "#D4933C", "#5B6FB8", "#8B6BAE", "#4A9E9E"];

  if (loading) return <div className="mx-auto max-w-4xl p-6 lg:p-8"><p className="text-sm text-secondary-400">Loading…</p></div>;

  return (
    <div className="mx-auto max-w-4xl p-6 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-secondary-700 dark:text-secondary-200">Finance</h1>
          <p className="mt-1 text-secondary-500">Understand your money patterns</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="rounded-full bg-[#3D8B5E] px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-[#2D7B4E] transition-all">+ Add Record</button>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</div>}

      {showAdd && (
        <div className="mb-6 animate-fade-in rounded-2xl border border-secondary-200 bg-white p-5 dark:border-secondary-700 dark:bg-secondary-800">
          <div className="grid gap-3 sm:grid-cols-4">
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="rounded-xl border border-secondary-200 px-3 py-2.5 text-sm dark:border-secondary-600 dark:bg-secondary-800">
              <option value="expense">Expense</option><option value="income">Income</option>
            </select>
            <input value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="Amount" type="number"
              className="rounded-xl border border-secondary-200 px-4 py-2.5 text-sm placeholder-secondary-400 focus:border-[#3D8B5E] focus:outline-none dark:border-secondary-600 dark:bg-secondary-800" />
            <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Category"
              className="rounded-xl border border-secondary-200 px-4 py-2.5 text-sm placeholder-secondary-400 dark:border-secondary-600 dark:bg-secondary-800" />
            <button onClick={addRecord} disabled={saving} className="rounded-xl bg-[#3D8B5E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2D7B4E] disabled:opacity-60">{saving ? "…" : "Add"}</button>
          </div>
        </div>
      )}

      {/* Overview cards */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {overview && [
          { label: "Income", value: fmt(overview.totalIncome), color: "#3D8B5E" },
          { label: "Expenses", value: fmt(overview.totalExpenses), color: "#D4726A" },
          { label: "Balance", value: fmt(overview.balance), color: overview.balance >= 0 ? "#3D8B5E" : "#D4726A" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-secondary-200 bg-white p-4 dark:border-secondary-700 dark:bg-secondary-800">
            <p className="text-xs text-secondary-400">{c.label}</p>
            <p className="mt-1 font-display text-xl font-bold" style={{ color: c.color }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Spending by category */}
        <div className="rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
          <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
            <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Spending by Category</h2>
          </div>
          <div className="p-6 space-y-4">
            {spending.length === 0 ? <p className="text-sm text-secondary-400">No data yet.</p> : spending.map((s, i) => {
              const max = Math.max(...spending.map(x => x.total), 1);
              return (
                <div key={s.category}>
                  <div className="flex justify-between mb-1.5 text-sm">
                    <span className="font-medium text-secondary-700 dark:text-secondary-200">{s.category || "Uncategorized"}</span>
                    <span className="text-secondary-400">{fmt(s.total)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary-100 dark:bg-secondary-700">
                    <div className="h-2 rounded-full" style={{ width: `${(s.total/max)*100}%`, backgroundColor: catColors[i % catColors.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent transactions */}
        <div className="rounded-2xl border border-secondary-200 bg-white dark:border-secondary-700 dark:bg-secondary-800">
          <div className="border-b border-secondary-100 px-6 py-4 dark:border-secondary-700">
            <h2 className="font-display text-lg font-semibold text-secondary-700 dark:text-secondary-200">Recent</h2>
          </div>
          <div className="divide-y divide-secondary-100 dark:divide-secondary-700">
            {transactions.length === 0 ? <p className="px-6 py-8 text-sm text-secondary-400">No transactions yet.</p> : transactions.slice(0, 8).map(t => (
              <div key={t.id} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-secondary-700 dark:text-secondary-200">{t.category || t.type}</p>
                  {t.notes && <p className="text-xs text-secondary-400">{t.notes}</p>}
                </div>
                <span className={`text-sm font-semibold ${t.type === "income" ? "text-[#3D8B5E]" : "text-[#D4726A]"}`}>
                  {t.type === "income" ? "+" : "-"}{fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
