"use client";

import { AppNav } from "@/components/layout/AppNav";
import { Copy, Send, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

type QueueItem = {
  id: number;
  status: string;
  channel: string;
  message: string;
  full_name: string;
  company: string;
  linkedin_url: string;
  created_at: string;
};

export default function OutreachPage() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/outreach/queue");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function dispatch() {
    setDispatching(true);
    const res = await fetch("/api/outreach/dispatch", { method: "POST" });
    const data = await res.json();
    setNotice(data.ok ? `Marked ${data.sent} queued messages as sent.` : data.error);
    await load();
    setDispatching(false);
  }

  async function update(id: number, status: string) {
    await fetch("/api/outreach/queue", {
      method: "PATCH",
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setNotice("Message copied.");
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-[var(--muted)]">Manual-safe sender</p>
            <h1 className="text-3xl font-semibold">Outreach Queue</h1>
          </div>
          <button onClick={dispatch} disabled={dispatching} className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm text-[var(--brand-contrast)] disabled:opacity-60">
            <Send size={16} /> {dispatching ? "Dispatching..." : "Dispatch Queued"}
          </button>
        </div>
        {notice ? <p className="mt-4 text-sm text-emerald-700">{notice}</p> : null}

        <div className="mt-6 grid gap-4">
          {loading ? <p className="rounded-xl border bg-[var(--card)] p-4 text-sm text-[var(--muted)]">Loading queue...</p> : null}
          {!loading && items.length === 0 ? <p className="rounded-xl border bg-[var(--card)] p-4 text-sm text-[var(--muted)]">No queued messages yet. Run the pipeline from the dashboard.</p> : null}
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border bg-[var(--card)] p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div>
                  <p className="font-semibold">{item.full_name}</p>
                  <p className="text-sm text-[var(--muted)]">{item.company} · {item.channel}</p>
                  <a href={item.linkedin_url} target="_blank" className="text-sm text-indigo-600">Open profile</a>
                </div>
                <select value={item.status} onChange={(e) => update(item.id, e.target.value)} className="h-10 rounded-lg border px-3 text-sm">
                  {["queued", "sent", "replied", "meeting_booked", "failed"].map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6">{item.message}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => copy(item.message)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                  <Copy size={15} /> Copy
                </button>
                <button onClick={() => update(item.id, "sent")} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                  <CheckCircle2 size={15} /> Mark Sent
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
