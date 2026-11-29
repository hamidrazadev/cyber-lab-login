import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

// INTENTIONALLY VULNERABLE (lab only, localhost only).
// Weakness 1: user input is concatenated into the SQL string (SQL injection).
// Weakness 2: raw database errors are sent back to the client (information leak).
// Weakness 3: passwords are compared in plain text; the session cookie is readable by JavaScript.
export async function POST(req: Request) {
  const { username = "", password = "" } = await req.json().catch(() => ({}));
  const sql = `SELECT id, username FROM users_v1 WHERE username='${username}' AND password='${password}'`;
  try {
    const row = getDb().prepare(sql).get() as { username: string } | undefined;
    const res = NextResponse.json({
      ok: !!row,
      user: row?.username ?? null,
      sql,
      message: row ? "Login successful" : "Invalid credentials",
    });
    if (row) res.cookies.set("session", row.username, { path: "/" }); // not HttpOnly
    return res;
  } catch (e) {
    return NextResponse.json({ ok: false, sql, error: String(e) }, { status: 500 });
  }
}
