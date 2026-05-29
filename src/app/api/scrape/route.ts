import { scrapeLinkedInPost } from "@/lib/playwright/scraper";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { postUrl } = await req.json();
    const users = await scrapeLinkedInPost(postUrl);
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json({ error: "Scrape failed" }, { status: 500 });
  }
}
