import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await db.query(
    `select id, run_date, influencers_checked, engagers_discovered, leads_qualified, messages_queued, created_at
     from pipeline_runs
     order by created_at desc
     limit 20`,
  );
  return NextResponse.json({ items: result.rows });
}
