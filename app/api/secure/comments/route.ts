import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// SECURE VERSION: length validation here; output encoding happens in the page
// (React renders the text as plain text, never as HTML).
export async function GET() {
  return NextResponse.json(getDb().prepare("SELECT id, body FROM comments_v2 ORDER BY id DESC").all());
}

export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  const body = typeof data?.body === "string" ? data.body.trim() : "";
  if (body.length < 1 || body.length > 200) {
    return NextResponse.json({ ok: false, message: "Comment must be 1 to 200 characters" }, { status: 400 });
  }
  getDb().prepare("INSERT INTO comments_v2 (body) VALUES (?)").run(body);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  getDb().prepare("DELETE FROM comments_v2").run();
  return NextResponse.json({ ok: true });
}
