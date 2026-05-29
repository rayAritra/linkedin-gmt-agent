"use client";

import { AppNav } from "@/components/layout/AppNav";
import { Lead, LeadStatus } from "@/types";
import { useEffect, useState } from "react";

const statuses: LeadStatus[] = ["new", "contacted", "replied", "qualified", "won"];

export default function LeadsPage() {
  const [items, setItems] = useState<Lead[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<LeadStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ fullName: "", headline: "", company: "", linkedinUrl: "", score: "" });
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/leads?q=${encodeURIComponent(q)}&status=${status}&page=${page}&pageSize=${pageSize}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setTotal(data.total ?? 0);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [q, page, status]);

  async function updateStatus(id: number, nextStatus: LeadStatus) {
    await fetch("/api/leads", {
      method: "PATCH",
      body: JSON.stringify({ id, status: nextStatus }),
    });
    load();
  }

  async function addLead() {
    setNotice("");
    const res = await fetch("/api/leads", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        score: form.score ? Number(form.score) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Could not save lead");
      return;
    }
    setForm({ fullName: "", headline: "", company: "", linkedinUrl: "", score: "" });
    setNotice("Lead saved.");
    await load();
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-semibold">Lead Management</h1>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name/company" className="w-full rounded-lg border p-3 sm:max-w-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value as LeadStatus | "all")} className="rounded-lg border p-3">
            <option value="all">All status</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="mt-5 grid gap-3 rounded-xl border bg-[var(--card)] p-4 md:grid-cols-[1fr_1.2fr_1fr_1.4fr_100px_auto]">
          <input value={form.fullName} onChange={(e) => setForm((v) => ({ ...v, fullName: e.target.value }))} placeholder="Name" className="rounded-lg border p-3" />
          <input value={form.headline} onChange={(e) => setForm((v) => ({ ...v, headline: e.target.value }))} placeholder="Headline" className="rounded-lg border p-3" />
          <input value={form.company} onChange={(e) => setForm((v) => ({ ...v, company: e.target.value }))} placeholder="Company" className="rounded-lg border p-3" />
          <input value={form.linkedinUrl} onChange={(e) => setForm((v) => ({ ...v, linkedinUrl: e.target.value }))} placeholder="LinkedIn URL" className="rounded-lg border p-3" />
          <input value={form.score} onChange={(e) => setForm((v) => ({ ...v, score: e.target.value }))} type="number" min={1} max={10} placeholder="Score" className="rounded-lg border p-3" />
          <button onClick={addLead} className="rounded-lg bg-[var(--brand)] px-4 py-3 text-sm text-[var(--brand-contrast)]">Add</button>
        </div>
        {notice ? <p className="mt-3 text-sm text-emerald-700">{notice}</p> : null}
        <div className="mt-6 overflow-x-auto rounded-lg border bg-[var(--card)]">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b bg-slate-50 text-[var(--muted)]">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Company</th>
                <th className="p-3">Headline</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>Loading leads...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>No leads found.</td></tr>
              ) : (
                items.map((lead) => (
                  <tr key={lead.id} className="border-b">
                    <td className="p-3">{lead.full_name}</td>
                    <td className="p-3">{lead.company}</td>
                    <td className="p-3">{lead.headline}</td>
                    <td className="p-3">{lead.score ?? "-"}</td>
                    <td className="p-3 capitalize">{lead.status}</td>
                    <td className="p-3">
                      <select
                        className="rounded border p-2"
                        value={lead.status}
                        onChange={(e) => updateStatus(lead.id, e.target.value as LeadStatus)}
                      >
                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm text-[var(--muted)]">
          <p>Total leads: {total}</p>
          <div className="flex gap-2">
            <button className="rounded border px-3 py-1 disabled:opacity-50" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              Prev
            </button>
            <span className="px-2 py-1">Page {page}</span>
            <button className="rounded border px-3 py-1 disabled:opacity-50" onClick={() => setPage((p) => p + 1)} disabled={page * pageSize >= total}>
              Next
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
