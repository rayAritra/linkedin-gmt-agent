import { runHealthcarePipeline } from "@/lib/gtm/pipeline";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const summary = await runHealthcarePipeline();
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Pipeline run failed" },
      { status: 500 },
    );
  }
}
