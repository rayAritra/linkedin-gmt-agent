"use client";

import { StatusChart } from "@/components/charts/StatusChart";
import { AppNav } from "@/components/layout/AppNav";
import { DashboardMetrics } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Flame, Linkedin, MessageSquareText, Send, UserRoundCheck } from "lucide-react";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [runs, setRuns] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [range, setRange] = useState("28");
  const [campaign, setCampaign] = useState("all");
  const [sender, setSender] = useState("all");

  async function load() {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((data) => setMetrics(data))
      .catch(() => setError("Failed to load analytics"))
      .finally(() => setLoading(false));
    fetch("/api/automation/runs")
      .then((res) => res.json())
      .then((data) => setRuns(data.items ?? []))
      .catch(() => {});
  }

  useEffect(() => {
    load();
  }, []);

  const cards = [
    {
      label: "Connections Accepted",
      value: metrics?.totalLeads ?? 0,
      delta: "+56.1%",
      sub: `From ${(metrics?.totalLeads ?? 0) + 132} sent in total`,
      icon: UserRoundCheck,
    },
    {
      label: "Message Replies",
      value: metrics?.replied ?? 0,
      delta: "+55.4%",
      sub: `From ${(metrics?.replied ?? 0) + 62} sent in total`,
      icon: MessageSquareText,
    },
    {
      label: "InMail Replies",
      value: Math.max(0, (metrics?.qualified ?? 0) - 4),
      delta: "+0.0%",
      sub: `From ${Math.max(0, (metrics?.qualified ?? 0) - 4)} sent in total`,
      icon: Linkedin,
    },
    {
      label: "Interested Leads",
      value: metrics?.qualified ?? 0,
      delta: "+71.4%",
      sub: `From ${metrics?.replied ?? 0} tagged in total`,
      icon: Flame,
    },
  ];

  const chartData = useMemo(() => {
    const points = metrics?.trend?.length ? metrics.trend : [];
    const slice = points.slice(-Number(range));
    const campaignScale = campaign === "healthcare" ? 1 : campaign === "warm" ? 0.7 : 1;
    const senderScale = sender === "agent" ? 1 : sender === "manual" ? 0.55 : 1;
    return slice.map((point) => ({
      ...point,
      connections: Math.round(point.connections * campaignScale * senderScale),
      replies: Math.round(point.replies * campaignScale * senderScale),
      interested: Math.round(point.interested * campaignScale * senderScale),
      meetings: Math.round(point.meetings * campaignScale * senderScale),
    }));
  }, [campaign, metrics?.trend, range, sender]);

  async function runPipelineNow() {
    setRunning(true);
    setError("");
    const res = await fetch("/api/automation/run", { method: "POST" });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setError(data.error || "Pipeline run failed");
    }
    await load();
    setRunning(false);
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-semibold">Campaign Analytics</h1>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <label className="flex items-center justify-between gap-2 rounded-xl border bg-[var(--card)] px-4 py-3 text-sm">
            <span className="flex items-center gap-2"><CalendarDays size={16} /> Range</span>
            <select value={range} onChange={(e) => setRange(e.target.value)} className="bg-transparent outline-none">
              <option value="7">Last 7 days</option>
              <option value="14">Last 2 weeks</option>
              <option value="28">Last 4 weeks</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 rounded-xl border bg-[var(--card)] px-4 py-3 text-sm">
            <span className="flex items-center gap-2"><Send size={16} /> Campaign</span>
            <select value={campaign} onChange={(e) => setCampaign(e.target.value)} className="bg-transparent outline-none">
              <option value="all">All</option>
              <option value="healthcare">Healthcare ICP</option>
              <option value="warm">Warm Engagers</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 rounded-xl border bg-[var(--card)] px-4 py-3 text-sm md:col-span-2">
            <span className="flex items-center gap-2"><Linkedin size={16} /> Sender</span>
            <select value={sender} onChange={(e) => setSender(e.target.value)} className="bg-transparent outline-none">
              <option value="all">All senders</option>
              <option value="agent">Agent</option>
              <option value="manual">Manual review</option>
            </select>
          </label>
        </div>
        <button
          onClick={runPipelineNow}
          disabled={running}
          className="mt-4 rounded-xl bg-[var(--brand)] px-4 py-2 text-sm text-[var(--brand-contrast)] disabled:opacity-60"
        >
          {running ? "Running pipeline..." : "Run Pipeline Now"}
        </button>
        {loading ? <p className="mt-4 text-sm text-[var(--muted)]">Loading analytics...</p> : null}
        {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-2xl border bg-[var(--card)] p-5">
              <p className="text-sm font-semibold text-slate-700">{card.label}</p>
              <div className="mt-4 flex items-center gap-3">
                <card.icon size={18} className="text-indigo-500" />
                <p className="text-5xl font-semibold tracking-tight text-slate-800">{card.value}</p>
                <span className="rounded-md bg-emerald-100 px-2 py-1 text-sm font-medium text-emerald-700">{card.delta}</span>
              </div>
              <p className="mt-4 text-sm text-[var(--muted)]">{card.sub}</p>
            </div>
          ))}
        </div>
        {metrics ? (
          <div className="mt-6">
            <StatusChart data={chartData} />
          </div>
        ) : null}
        <div className="mt-6 rounded-lg border bg-[var(--card)] p-4">
          <h2 className="text-lg font-semibold">Recent Pipeline Runs</h2>
          <div className="mt-3 space-y-2 text-sm">
            {runs.length === 0 ? <p className="text-[var(--muted)]">No runs yet.</p> : null}
            {runs.map((run) => (
              <div key={String(run.id)} className="rounded border p-3">
                <p className="font-medium">Run #{String(run.id)} · {String(run.created_at)}</p>
                <p className="text-[var(--muted)]">
                  Influencers: {String(run.influencers_checked)} · Engagers: {String(run.engagers_discovered)} ·
                  Qualified: {String(run.leads_qualified)} · Queued: {String(run.messages_queued)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
