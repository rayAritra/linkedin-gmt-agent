import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await db.query(
    `select oq.id, oq.status, oq.channel, oq.message, oq.created_at,
            l.full_name, l.company, l.linkedin_url
     from outreach_queue oq
     join leads l on l.id = oq.lead_id
     order by oq.created_at desc
     limit 100`,
  );
  return NextResponse.json({ items: result.rows });
}

export async function PATCH(request: Request) {
  const { id, status } = await request.json();
  const updated = await db.query<{ lead_id: number }>(
    "update outreach_queue set status = $1, updated_at = now() where id = $2 returning lead_id",
    [status, id],
  );
  const leadId = updated.rows[0]?.lead_id;
  if (leadId && status === "replied") {
    await db.query("update leads set status = 'replied' where id = $1", [leadId]);
  }
  if (leadId && status === "meeting_booked") {
    await db.query("update leads set status = 'won' where id = $1", [leadId]);
  }
  return NextResponse.json({ ok: true });
}
