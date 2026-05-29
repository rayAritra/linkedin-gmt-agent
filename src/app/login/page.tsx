"use client";

import { authWithPassword } from "@/lib/actions/auth";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

const initialState = { ok: false, message: "" };

export default function LoginPage() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    async (_prevState: typeof initialState, formData: FormData) => authWithPassword(formData),
    initialState,
  );

  useEffect(() => {
    if (state.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }, [router, state]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-6">
      <form action={formAction} className="w-full rounded-xl border bg-[var(--card)] p-6">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Enter email and password to continue.</p>
        <input
          name="email"
          type="email"
          required
          placeholder="founder@company.com"
          className="mt-4 w-full rounded-lg border p-3"
        />
        <input
          name="password"
          type="password"
          required
          minLength={6}
          placeholder="Enter password"
          className="mt-3 w-full rounded-lg border p-3"
        />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="submit"
            name="mode"
            value="signin"
            disabled={pending}
            className="rounded-lg bg-[var(--brand)] px-4 py-3 text-[var(--brand-contrast)] disabled:opacity-60"
          >
            {pending ? "Please wait..." : "Sign In"}
          </button>
          <button
            type="submit"
            name="mode"
            value="signup"
            disabled={pending}
            className="rounded-lg border px-4 py-3 disabled:opacity-60"
          >
            {pending ? "Please wait..." : "Sign Up"}
          </button>
        </div>
        {state.message ? (
          <p className={`mt-3 text-sm ${state.ok ? "text-emerald-600" : "text-red-600"}`}>{state.message}</p>
        ) : null}
      </form>
    </main>
  );
}
