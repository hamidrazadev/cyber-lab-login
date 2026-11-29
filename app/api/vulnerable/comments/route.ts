import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// INTENTIONALLY VULNERABLE: comments are stored as-is with no validation.
// The XSS weakness is in the page, which renders them as raw HTML.
export async function GET() {
  return NextResponse.json(getDb().prepare("SELECT id, body FROM comments_v1 ORDER BY id DESC").all());
}

export async function POST(req: Request) {
  const { body = "" } = await req.json().catch(() => ({}));
  getDb().prepare("INSERT INTO comments_v1 (body) VALUES (?)").run(String(body));
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  getDb().prepare("DELETE FROM comments_v1").run();
  return NextResponse.json({ ok: true });
}
