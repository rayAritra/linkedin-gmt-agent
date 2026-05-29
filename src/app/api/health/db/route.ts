import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { ok: false, message: "Missing DATABASE_URL in .env.local" },
      { status: 500 },
    );
  }

  try {
    await db.query("select 1");
    return NextResponse.json({ ok: true, message: "Database connected" });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error instanceof Error ? error.message : "Unknown DB error" },
      { status: 500 },
    );
  }
}
