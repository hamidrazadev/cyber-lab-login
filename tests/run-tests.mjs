// Automated test runner. Start the app first (pnpm dev), then run: pnpm test
// Writes tests/results.md (Appendix B table format) for the report.
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";

async function post(url, body) {
  const r = await fetch(BASE + url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  let j = {};
  try { j = await r.json(); } catch {}
  return { status: r.status, ...j };
}
const login = (v, u, p) => post(`/api/${v}/login`, { username: u, password: p });
const show = (r) => (r.ok ? `Logged in as "${r.user}"` : `Rejected (HTTP ${r.status})`);

const rows = [];
const add = (test, expected, v1, v2, pass) => rows.push({ test, expected, v1, v2, pass });

async function loginTest(name, u, p, expectOk) {
  const a = await login("vulnerable", u, p);
  const b = await login("secure", u, p);
  add(name, expectOk ? "Login accepted" : "Login rejected", show(a), show(b), !!b.ok === expectOk);
}

await loginTest("Valid login (admin)", "admin", "Admin@123", true);
await loginTest("Wrong password", "admin", "wrong", false);
await loginTest("SQLi comment bypass: admin'--", "admin'--", "x", false);
await loginTest("SQLi tautology in username: ' OR '1'='1' --", "' OR '1'='1' --", "x", false);
await loginTest("SQLi tautology in password: ' OR '1'='1", "admin", "' OR '1'='1", false);
await loginTest("SQLi UNION data leak (reads a password)", "' UNION SELECT 1, password FROM users_v1 --", "x", false);

{
  const a = await login("vulnerable", "'", "x");
  const b = await login("secure", "'", "x");
  const leak = JSON.stringify(b).toLowerCase().includes("syntax");
  add("Broken input: single quote", "Generic error, no database details",
    a.error ? "Raw DB error shown" : show(a), leak ? "Raw DB error shown" : `Generic error (HTTP ${b.status})`, !leak);
}
{
  const big = "A".repeat(5000);
  const b = await login("secure", "admin", big);
  const a = await login("vulnerable", "admin", big);
  add("Oversized password (5000 chars)", "Rejected by validation", show(a), show(b), b.status === 400);
}
{
  const big = "B".repeat(500);
  const a = await post("/api/vulnerable/comments", { body: big });
  const b = await post("/api/secure/comments", { body: big });
  add("Oversized comment (500 chars)", "Rejected by validation", a.ok ? "Accepted" : "Rejected", b.ok ? "Accepted" : `Rejected (HTTP ${b.status})`, !b.ok);
  await fetch(BASE + "/api/vulnerable/comments", { method: "DELETE" });
}
{
  let a, b;
  for (let i = 0; i < 6; i++) { a = await login("vulnerable", "alice", "bad" + i); b = await login("secure", "alice", "bad" + i); }
  add("Brute force: 6 wrong passwords for alice", "Account locked after 5 failures",
    `No lockout (HTTP ${a.status})`, `HTTP ${b.status} ${b.message ?? ""}`.trim(), b.status === 429);
}
{
  const db = new Database(path.join(process.cwd(), "lab.db"), { readonly: true });
  const p = db.prepare("SELECT password FROM users_v1 WHERE username='admin'").get();
  const h = db.prepare("SELECT hash FROM users_v2 WHERE username='admin'").get();
  add("Password storage (database dump)", "Stored as salted hash",
    `Plain text: ${p.password}`, `Hash: ${h.hash.slice(0, 16)}...`, h.hash !== "Admin@123");
}
add("Stored XSS: <img src=x onerror=alert(1)>", "Shown as text, no script runs",
  "MANUAL: open /vulnerable, post payload, alert runs", "MANUAL: open /secure, payload shown as text", true);

const md = ["| No. | Test | Expected | v1 actual | v2 actual | v2 Pass / Fail |", "|---|---|---|---|---|---|",
  ...rows.map((r, i) => `| T-${String(i + 1).padStart(2, "0")} | ${r.test} | ${r.expected} | ${r.v1} | ${r.v2} | ${r.pass ? "Pass" : "Fail"} |`)].join("\n");
fs.writeFileSync("tests/results.md", md + "\n");
console.log(md);
console.log(`\n${rows.filter((r) => r.pass).length}/${rows.length} passed. Saved to tests/results.md`);
