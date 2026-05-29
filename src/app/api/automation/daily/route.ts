import { dispatchOutreachQueue, runHealthcarePipeline } from "@/lib/gtm/pipeline";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const auth = request.headers.get("authorization") || "";
  const secret = process.env.CRON_SECRET || "";
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runHealthcarePipeline();
    const dispatch = await dispatchOutreachQueue(100);
    return NextResponse.json({ ok: true, summary, dispatch });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Daily automation failed" },
      { status: 500 },
    );
  }
}
