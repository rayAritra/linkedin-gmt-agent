"use client";

import { AppNav } from "@/components/layout/AppNav";
import { useState } from "react";

export default function PersonalizationPage() {
  const [input, setInput] = useState({ name: "", role: "", company: "" });
  const [message, setMessage] = useState("");

  async function generate() {
    const res = await fetch("/api/personalize", {
      method: "POST",
      body: JSON.stringify(input),
    });
    const data = await res.json();
    setMessage(data.output ?? data.error);
  }

  return (
    <>
      <AppNav />
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-semibold">AI Personalization</h1>
        <div className="mt-6 space-y-3 rounded-lg border bg-[var(--card)] p-4">
          <input placeholder="Lead name" className="w-full rounded border p-3" onChange={(e) => setInput((v) => ({ ...v, name: e.target.value }))} />
          <input placeholder="Role" className="w-full rounded border p-3" onChange={(e) => setInput((v) => ({ ...v, role: e.target.value }))} />
          <input placeholder="Company" className="w-full rounded border p-3" onChange={(e) => setInput((v) => ({ ...v, company: e.target.value }))} />
          <button onClick={generate} className="rounded-lg bg-[var(--brand)] px-4 py-2 text-[var(--brand-contrast)]">Generate Message</button>
        </div>
        {message ? <pre className="mt-5 whitespace-pre-wrap rounded-lg border bg-[var(--card)] p-4 text-sm">{message}</pre> : null}
      </main>
    </>
  );
}
