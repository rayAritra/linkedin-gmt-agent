"use client";

import { AppNav } from "@/components/layout/AppNav";
import { Activity, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type Influencer = {
  id: number;
  name: string;
  linkedin_url: string;
  niche: string;
  active: boolean;
  priority: number;
};

export default function WatchlistPage() {
  const [items, setItems] = useState<Influencer[]>([]);
  const [form, setForm] = useState({ name: "", linkedinUrl: "", niche: "healthcare", priority: "100" });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/watchlist");
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addInfluencer() {
    setMessage("");
    const res = await fetch("/api/watchlist", {
      method: "POST",
      body: JSON.stringify({ ...form, priority: Number(form.priority) }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not save influencer");
      return;
    }
    setForm({ name: "", linkedinUrl: "", niche: "healthcare", priority: "100" });
    await load();
  }

  async function toggle(item: Influencer) {
    await fetch("/api/watchlist", {
      method: "PATCH",
      body: JSON.stringify({ id: item.id, active: !item.active }),
    });
    await load();
  }

  async function remove(id: number) {
    await fetch(`/api/watchlist?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-[var(--muted)]">Source discovery</p>
            <h1 className="text-3xl font-semibold">Influencer Watchlist</h1>
          </div>
          <div className="rounded-xl border bg-[var(--card)] px-4 py-3 text-sm">
            <span className="font-semibold">{items.filter((item) => item.active).length}</span> active sources
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-xl border bg-[var(--card)] p-4 md:grid-cols-[1fr_1.6fr_1fr_120px_auto]">
          <input value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder="Influencer name" className="rounded-lg border p-3" />
          <input value={form.linkedinUrl} onChange={(e) => setForm((v) => ({ ...v, linkedinUrl: e.target.value }))} placeholder="LinkedIn profile URL" className="rounded-lg border p-3" />
          <input value={form.niche} onChange={(e) => setForm((v) => ({ ...v, niche: e.target.value }))} placeholder="Niche" className="rounded-lg border p-3" />
          <input value={form.priority} onChange={(e) => setForm((v) => ({ ...v, priority: e.target.value }))} type="number" className="rounded-lg border p-3" />
          <button onClick={addInfluencer} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-3 text-sm text-[var(--brand-contrast)]">
            <Plus size={16} /> Add
          </button>
        </div>
        {message ? <p className="mt-3 text-sm text-red-600">{message}</p> : null}

        <div className="mt-6 overflow-hidden rounded-xl border bg-[var(--card)]">
          {loading ? <p className="p-4 text-sm text-[var(--muted)]">Loading watchlist...</p> : null}
          {items.map((item) => (
            <div key={item.id} className="grid gap-3 border-b p-4 md:grid-cols-[1fr_2fr_120px_120px_auto] md:items-center">
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-[var(--muted)]">{item.niche}</p>
              </div>
              <a href={item.linkedin_url} target="_blank" className="truncate text-sm text-indigo-600">{item.linkedin_url}</a>
              <span className="text-sm text-[var(--muted)]">Priority {item.priority}</span>
              <button onClick={() => toggle(item)} className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm ${item.active ? "text-emerald-700" : "text-slate-500"}`}>
                <Activity size={15} /> {item.active ? "Active" : "Paused"}
              </button>
              <button onClick={() => remove(item.id)} className="inline-flex items-center justify-center rounded-lg border px-3 py-2 text-sm text-red-600">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
