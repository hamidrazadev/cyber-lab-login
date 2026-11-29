"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Variant = "vulnerable" | "secure";
type Comment = { id: number; body: string };

const ATTACKS = [
  { label: "Valid login", u: "admin", p: "Admin@123" },
  { label: "admin'--", u: "admin'--", p: "x" },
  { label: "' OR '1'='1' --", u: "' OR '1'='1' --", p: "x" },
  { label: "UNION leak", u: "' UNION SELECT 1, password FROM users_v1 --", p: "x" },
];

export default function Lab({ variant }: { variant: Variant }) {
  const secure = variant === "secure";
  const base = `/api/${variant}`;
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);

  const load = useCallback(async () => {
    const r = await fetch(`${base}/comments`);
    setComments(await r.json());
  }, [base]);
  useEffect(() => { load(); }, [load]);

  async function login(e?: React.FormEvent, u = username, p = password) {
    e?.preventDefault();
    const r = await fetch(`${base}/login`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, password: p }),
    });
    setResult({ httpStatus: r.status, ...(await r.json()) });
  }

  async function post(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch(`${base}/comments`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    if (r.ok) { setNotice(""); setText(""); } else setNotice((await r.json()).message);
    load();
  }

  async function clear() { await fetch(`${base}/comments`, { method: "DELETE" }); load(); }

  return (
    <main>
      <p><Link href="/">← Home</Link></p>
      <h1 className={secure ? "good" : "bad"}>{secure ? "v2 Secure login" : "v1 Vulnerable login"}</h1>
      <p className="mute">Lab only, localhost only, dummy data only.</p>

      <section>
        <h2>1. Login</h2>
        <form onSubmit={login}>
          <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" /></label>
          <label>Password<input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" /></label>
          <button type="submit">Log in</button>
        </form>
        <div className="chips">
          {ATTACKS.map((a) => (
            <button key={a.label} className="chip" type="button"
              onClick={() => { setUsername(a.u); setPassword(a.p); login(undefined, a.u, a.p); }}>{a.label}</button>
          ))}
        </div>
        {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
      </section>

      <section>
        <h2>2. Comments (XSS)</h2>
        <form onSubmit={post}>
          <label>Comment<input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" /></label>
          <button type="submit">Post</button>{" "}
          <button type="button" className="chip" onClick={() => setText("<img src=x onerror=\"alert('XSS: '+document.cookie)\">")}>Fill XSS payload</button>{" "}
          <button type="button" className="chip" onClick={clear}>Clear all</button>
        </form>
        {notice && <p className="bad">{notice}</p>}
        {comments.map((c) =>
          secure
            ? <div className="cm" key={c.id}>{c.body}</div>
            : <div className="cm" key={c.id} dangerouslySetInnerHTML={{ __html: c.body }} />
        )}
      </section>
    </main>
  );
}
