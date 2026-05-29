import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const result = await db.query(
    "select id, name, linkedin_url, niche, active, priority, created_at from watchlist_influencers order by priority asc, created_at desc",
  );
  return NextResponse.json({ items: result.rows });
}

export async function POST(request: Request) {
  const { name, linkedinUrl, niche = "healthcare", priority = 100 } = await request.json();
  if (!name || !linkedinUrl) {
    return NextResponse.json({ error: "name and linkedinUrl are required" }, { status: 400 });
  }
  const result = await db.query(
    `insert into watchlist_influencers (name, linkedin_url, niche, priority, active)
     values ($1, $2, $3, $4, true)
     on conflict (linkedin_url) do update
     set name = excluded.name, niche = excluded.niche, priority = excluded.priority
     returning id, name, linkedin_url, niche, active, priority, created_at`,
    [name, linkedinUrl, niche, priority],
  );
  return NextResponse.json({ item: result.rows[0] });
}

export async function PATCH(request: Request) {
  const { id, active, priority } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const result = await db.query(
    `update watchlist_influencers
     set active = coalesce($2, active),
         priority = coalesce($3, priority)
     where id = $1
     returning id, name, linkedin_url, niche, active, priority, created_at`,
    [id, active, priority],
  );
  return NextResponse.json({ item: result.rows[0] });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  await db.query("delete from watchlist_influencers where id = $1", [id]);
  return NextResponse.json({ ok: true });
}
