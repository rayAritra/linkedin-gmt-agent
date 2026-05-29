import { dispatchOutreachQueue } from "@/lib/gtm/pipeline";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const result = await dispatchOutreachQueue(50);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Dispatch failed" },
      { status: 500 },
    );
  }
}
