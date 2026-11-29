import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { DUMMY, USERNAME_RE, clearFails, lockedFor, recordFail, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

// SECURE VERSION. Controls: input validation, parameterized query, salted hash,
// constant-time compare, generic errors, rate limiting, HttpOnly session cookie.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const username = body?.username;
  const password = body?.password;

  // 1. Allow-list validation (rejects quotes, spaces, SQL symbols and huge inputs)
  if (typeof username !== "string" || typeof password !== "string" ||
      !USERNAME_RE.test(username) || password.length < 1 || password.length > 64) {
    return NextResponse.json({ ok: false, message: "Invalid input" }, { status: 400 });
  }

  // 2. Rate limiting against brute force
  const wait = lockedFor(username);
  if (wait > 0) {
    return NextResponse.json({ ok: false, message: `Too many attempts. Try again in ${wait}s` }, { status: 429 });
  }

  // 3. Parameterized query: input is bound as data and can never change the SQL
  const row = getDb()
    .prepare("SELECT id, username, salt, hash FROM users_v2 WHERE username = ?")
    .get(username) as { username: string; salt: string; hash: string } | undefined;

  // 4. Salted hash check (a dummy hash is used for unknown users to keep timing similar)
  const valid = verifyPassword(password, row?.salt ?? DUMMY.salt, row?.hash ?? DUMMY.hash) && !!row;

  if (!valid) {
    recordFail(username);
    // 5. Generic message: does not reveal whether the username exists
    return NextResponse.json({ ok: false, message: "Invalid username or password" }, { status: 401 });
  }

  clearFails(username);
  const res = NextResponse.json({ ok: true, user: row!.username, message: "Login successful" });
  // 6. Demo session cookie with protective flags
  res.cookies.set("session", crypto.randomBytes(32).toString("hex"), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 900,
  });
  return res;
}
