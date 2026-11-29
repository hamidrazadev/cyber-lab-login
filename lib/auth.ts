import crypto from "node:crypto";

// Salted password hashing with scrypt (built into Node, no extra package).
export function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const a = crypto.scryptSync(password, salt, 32);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b); // constant-time compare
}

// Used for unknown usernames so the response time does not reveal whether a user exists.
export const DUMMY = hashPassword("dummy-password-for-timing");

export const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

// Simple in-memory rate limiter: 5 failures -> locked for 30 seconds.
const g = globalThis as unknown as { _fails?: Map<string, { n: number; until: number }> };
const fails = (g._fails ??= new Map());
const MAX_FAILS = 5;
const LOCK_MS = 30_000;

export function lockedFor(key: string) {
  const e = fails.get(key);
  return e && e.until > Date.now() ? Math.ceil((e.until - Date.now()) / 1000) : 0;
}
export function recordFail(key: string) {
  const e = fails.get(key) ?? { n: 0, until: 0 };
  e.n += 1;
  if (e.n >= MAX_FAILS) { e.n = 0; e.until = Date.now() + LOCK_MS; }
  fails.set(key, e);
}
export function clearFails(key: string) { fails.delete(key); }
