import { callAI } from "@/lib/ai/models";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const output = await callAI("inbox", [
      { role: "system", content: "You are an SDR inbox copilot for founders. Keep replies short and specific." },
      { role: "user", content: body.message },
    ]);
    return NextResponse.json({ output });
  } catch {
    return NextResponse.json({ error: "Failed to generate inbox reply" }, { status: 500 });
  }
}
