import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "all";
  const page = Number(searchParams.get("page") ?? 1);
  const pageSize = Number(searchParams.get("pageSize") ?? 10);
  const offset = (page - 1) * pageSize;

  const whereParts: string[] = [];
  const values: Array<string | number> = [];
  if (q) {
    values.push(`%${q}%`);
    whereParts.push(`(full_name ilike $${values.length} or company ilike $${values.length})`);
  }
  if (status !== "all") {
    values.push(status);
    whereParts.push(`status = $${values.length}`);
  }
  const where = whereParts.length ? `where ${whereParts.join(" and ")}` : "";
  const limitIndex = values.length + 1;
  const offsetIndex = values.length + 2;

  const itemsQuery = `select * from leads ${where} order by created_at desc limit $${limitIndex} offset $${offsetIndex}`;
  const countQuery = `select count(*)::int as total from leads ${where}`;

  const [itemsRes, countRes] = await Promise.all([
    db.query(itemsQuery, [...values, pageSize, offset]),
    db.query<{ total: number }>(countQuery, values),
  ]);

  return NextResponse.json({
    items: itemsRes.rows,
    total: countRes.rows[0]?.total ?? 0,
    page,
    pageSize,
  });
}

export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json();
    await db.query("update leads set status = $1 where id = $2", [status, id]);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { fullName, headline = "", company = "", linkedinUrl, score = null } = await request.json();
    if (!fullName || !linkedinUrl) {
      return NextResponse.json({ error: "fullName and linkedinUrl are required" }, { status: 400 });
    }

    const result = await db.query(
      `insert into leads (full_name, headline, company, linkedin_url, status, score)
       values ($1, $2, $3, $4, 'new', $5)
       on conflict (linkedin_url) do update
       set full_name = excluded.full_name,
           headline = excluded.headline,
           company = excluded.company,
           score = excluded.score
       returning *`,
      [fullName, headline, company, linkedinUrl, score],
    );
    return NextResponse.json({ item: result.rows[0] });
  } catch {
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 });
  }
}
