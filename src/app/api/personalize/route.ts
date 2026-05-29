import { callAI } from "@/lib/ai/models";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const output = await callAI("personalize", [
      { role: "system", content: "You write concise founder-style LinkedIn outreach DMs." },
      {
        role: "user",
        content: `Write a 3-4 line DM.\nName: ${body.name}\nRole: ${body.role}\nCompany: ${body.company}`,
      },
    ]);
    return NextResponse.json({ output });
  } catch {
    return NextResponse.json({ error: "Failed to generate message" }, { status: 500 });
  }
}
