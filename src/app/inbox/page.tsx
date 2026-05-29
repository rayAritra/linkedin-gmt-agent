"use client";

import { AppNav } from "@/components/layout/AppNav";
import { Bot, CalendarCheck, CheckCircle2, Copy, Send, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

type InboxEvent = {
  id: number;
  incoming_message: string;
  suggested_reply: string;
  approved_reply: string;
  status: string;
  created_at: string;
  full_name: string | null;
  company: string | null;
};

export default function InboxPage() {
  const [message, setMessage] = useState("");
  const [events, setEvents] = useState<InboxEvent[]>([]);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/inbox/process");
    const data = await res.json();
    const items = data.items ?? [];
    setEvents(items);
    setDrafts(Object.fromEntries(items.map((item: InboxEvent) => [item.id, item.approved_reply || item.suggested_reply])));
  }

  useEffect(() => {
    load();
  }, []);

  async function processReply() {
    setLoading(true);
    setNotice("");
    const res = await fetch("/api/inbox/process", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Could not process reply");
    } else {
      setMessage("");
      setNotice("AI draft created for approval.");
      await load();
    }
    setLoading(false);
  }

  async function update(id: number, status: string, approvedReply?: string) {
    await fetch("/api/inbox/process", {
      method: "PATCH",
      body: JSON.stringify({ id, status, approvedReply }),
    });
    await load();
  }

  async function saveDraft(id: number) {
    await update(id, "draft", drafts[id]);
    setNotice("Draft saved.");
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setNotice("Reply copied. Send it from LinkedIn, then mark as sent.");
  }

  const counts = {
    draft: events.filter((event) => event.status === "draft").length,
    approved: events.filter((event) => event.status === "approved").length,
    sent: events.filter((event) => event.status === "sent").length,
    booked: events.filter((event) => event.status === "booked").length,
  };

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-[var(--muted)]">Draft approval workflow</p>
            <h1 className="text-3xl font-semibold">Inbox Assistant</h1>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-sm">
            {Object.entries(counts).map(([label, value]) => (
              <div key={label} className="rounded-lg border bg-[var(--card)] px-3 py-2">
                <p className="font-semibold">{value}</p>
                <p className="capitalize text-[var(--muted)]">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-xl border bg-[var(--card)] p-4">
          <textarea
            className="min-h-36 w-full rounded-lg border p-4"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste a prospect reply here. The agent will draft a response for approval."
          />
          <button onClick={processReply} disabled={loading || !message.trim()} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm text-[var(--brand-contrast)] disabled:opacity-60">
            <Bot size={16} /> {loading ? "Drafting..." : "Create AI Draft"}
          </button>
          {notice ? <p className="mt-3 text-sm text-emerald-700">{notice}</p> : null}
        </div>

        <div className="mt-6 grid gap-4">
          {events.length === 0 ? <p className="rounded-xl border bg-[var(--card)] p-4 text-sm text-[var(--muted)]">No inbox events yet.</p> : null}
          {events.map((event) => {
            const currentDraft = drafts[event.id] ?? event.approved_reply ?? event.suggested_reply;
            return (
              <div key={event.id} className="rounded-xl border bg-[var(--card)] p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <p className="font-semibold">{event.full_name ?? "Manual reply"}</p>
                    <p className="text-sm text-[var(--muted)]">{event.company ?? "No company"} · {event.status}</p>
                  </div>
                  <span className="h-fit rounded-full border px-3 py-1 text-xs font-medium capitalize">{event.status}</span>
                </div>
                <p className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">{event.incoming_message}</p>
                <label className="mt-3 block text-sm font-medium">Approved reply</label>
                <textarea
                  value={currentDraft}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [event.id]: e.target.value }))}
                  className="mt-2 min-h-32 w-full rounded-lg border p-4 text-sm leading-6"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => saveDraft(event.id)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <CheckCircle2 size={15} /> Save Draft
                  </button>
                  <button onClick={() => update(event.id, "approved", currentDraft)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <CheckCircle2 size={15} /> Approve
                  </button>
                  <button onClick={() => copy(currentDraft)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <Copy size={15} /> Copy
                  </button>
                  <button onClick={() => update(event.id, "sent", currentDraft)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <Send size={15} /> Mark Sent
                  </button>
                  <button onClick={() => update(event.id, "booked", currentDraft)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <CalendarCheck size={15} /> Booked
                  </button>
                  <button onClick={() => update(event.id, "closed", currentDraft)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                    <XCircle size={15} /> Close
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
