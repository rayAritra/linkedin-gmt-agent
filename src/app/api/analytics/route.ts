import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await db.query<{ status: string; score: number | null }>(
    "select status, score from leads",
  );
  const queue = await db.query<{ status: string; total: number }>(
    "select status, count(*)::int as total from outreach_queue group by status",
  );
  const trendResult = await db.query<{
    day: string;
    connections: number;
    replies: number;
    interested: number;
    meetings: number;
  }>(
    `with days as (
       select generate_series(current_date - interval '27 days', current_date, interval '1 day')::date as day
     )
     select
       to_char(days.day, 'DD Mon') as day,
       coalesce(count(l.id)::int, 0) as connections,
       coalesce(count(l.id) filter (where l.status = 'replied')::int, 0) as replies,
       coalesce(count(l.id) filter (where l.status in ('qualified', 'won'))::int, 0) as interested,
       coalesce(count(l.id) filter (where l.status = 'won')::int, 0) as meetings
     from days
     left join leads l on l.created_at::date = days.day
     group by days.day
     order by days.day`,
  );
  const rows = result.rows;
  const totalLeads = rows.length;
  const scored = rows.filter(
    (lead: { status: string; score: number | null }): lead is { status: string; score: number } =>
      typeof lead.score === "number",
  );
  const averageScore = scored.length
    ? Number((scored.reduce((acc, lead) => acc + lead.score, 0) / scored.length).toFixed(1))
    : 0;
  const replied = rows.filter((lead: { status: string; score: number | null }) => lead.status === "replied").length;
  const qualified = rows.filter((lead: { status: string; score: number | null }) => lead.status === "qualified").length;

  const statuses = ["new", "contacted", "replied", "qualified", "won"] as const;
  const byStatus = statuses.map((status) => ({
    status,
    count: rows.filter((lead: { status: string; score: number | null }) => lead.status === status).length,
  }));

  const queued = queue.rows.find((row) => row.status === "queued")?.total ?? 0;
  const sent = queue.rows.find((row) => row.status === "sent")?.total ?? 0;
  const meetings = rows.filter((lead: { status: string; score: number | null }) => lead.status === "won").length;

  return NextResponse.json({
    totalLeads,
    averageScore,
    replied,
    qualified,
    queued,
    sent,
    meetings,
    byStatus,
    trend: trendResult.rows,
  });
}
