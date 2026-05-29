import { callAI } from "@/lib/ai/models";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const incomingMessage = String(body.message || "").trim();
    const leadId = body.leadId ? Number(body.leadId) : null;
    if (!incomingMessage) {
      return NextResponse.json({ ok: false, error: "message is required" }, { status: 400 });
    }

    const suggestedReply = await callAI("inbox", [
      {
        role: "system",
        content:
          "You are a healthcare GTM SDR assistant. Write concise, helpful, non-clinical responses and move toward a meeting.",
      },
      { role: "user", content: incomingMessage },
    ]);

    const inserted = await db.query<{ id: number }>(
      `insert into inbox_events (lead_id, source, incoming_message, suggested_reply, approved_reply, status)
       values ($1, 'manual', $2, $3, $3, 'draft')
       returning id`,
      [leadId, incomingMessage, suggestedReply],
    );

    return NextResponse.json({
      ok: true,
      eventId: inserted.rows[0]?.id,
      suggestedReply,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Inbox processing failed" },
      { status: 500 },
    );
  }
}

export async function GET() {
  const result = await db.query(
    `select ie.id, ie.incoming_message, ie.suggested_reply, ie.approved_reply, ie.status, ie.created_at,
            l.full_name, l.company
     from inbox_events ie
     left join leads l on l.id = ie.lead_id
     order by ie.created_at desc
     limit 50`,
  );
  return NextResponse.json({ items: result.rows });
}

export async function PATCH(request: Request) {
  const { id, status, approvedReply } = await request.json();
  const updated = await db.query<{ lead_id: number | null }>(
    "update inbox_events set status = coalesce($1, status), approved_reply = coalesce($2, approved_reply) where id = $3 returning lead_id",
    [status, approvedReply, id],
  );
  const leadId = updated.rows[0]?.lead_id;
  if (leadId && (status === "sent" || status === "replied")) {
    await db.query("update leads set status = 'replied' where id = $1", [leadId]);
  }
  if (leadId && status === "booked") {
    await db.query("update leads set status = 'won' where id = $1", [leadId]);
  }
  return NextResponse.json({ ok: true });
}
