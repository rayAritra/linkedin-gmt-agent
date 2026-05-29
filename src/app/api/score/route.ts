import { callAI } from "@/lib/ai/models";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const output = await callAI("scoring", [
      { role: "system", content: "Score B2B outbound leads from 1-10 and explain in one sentence." },
      {
        role: "user",
        content: `Name: ${body.name}\nHeadline: ${body.headline}\nCompany: ${body.company}`,
      },
    ]);
    return NextResponse.json({ output });
  } catch {
    return NextResponse.json({ error: "Failed to score lead" }, { status: 500 });
  }
}
