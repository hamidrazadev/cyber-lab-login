import Link from "next/link";
import type { ReactNode } from "react";
import CopyAnchor from "@/components/docs/CopyAnchor";
import Flow, { type FlowStep } from "@/components/docs/Flow";
import TableOfContents from "@/components/docs/TableOfContents";
import Callout from "@/components/ui/Callout";
import CodeBlock from "@/components/ui/CodeBlock";
import styles from "@/components/docs/docs.module.css";

export const metadata = {
  title: "Documentation",
  description:
    "How the vulnerable and secure login lab works: architecture, database schema, request flows, attacks, controls, tests and limits.",
};

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture and request flow" },
  { id: "database", label: "Database model" },
  { id: "v1-workflow", label: "v1 login workflow" },
  { id: "v2-workflow", label: "v2 login workflow" },
  { id: "sql-injection", label: "SQL injection walkthrough" },
  { id: "stored-xss", label: "Stored XSS walkthrough" },
  { id: "controls", label: "Controls table" },
  { id: "tests", label: "Automated tests" },
  { id: "run", label: "How to run" },
  { id: "limits", label: "Known limits" },
];

const ARCH_STEPS: FlowStep[] = [
  {
    title: "Browser form",
    text: "LoginPanel holds the fields in client state. Attack chips fill them but never send.",
  },
  {
    title: "JSON request",
    text: "The form sends username and password to /api/{variant}/login.",
  },
  {
    title: "Route handler",
    text: "v1 concatenates SQL. v2 validates input and binds parameters.",
  },
  {
    title: "SQLite",
    text: "better-sqlite3 runs the statement against the local lab.db file.",
  },
  {
    title: "Response",
    text: "A JSON body plus a demo session cookie. v1 also returns the SQL.",
  },
  {
    title: "Result panel",
    text: "The page shows status, timing, verdict, JSON and SQL or controls.",
  },
];

const V1_STEPS: FlowStep[] = [
  {
    title: "Submit fields",
    text: "LoginPanel sends the exact input. Presets do not call the API.",
    tone: "neutral",
  },
  {
    title: "Concatenate SQL",
    text: "Username and password are pasted straight into the query string.",
    tone: "danger",
  },
  {
    title: "Run on users_v1",
    text: "SQLite compares the password as plain text.",
    tone: "danger",
  },
  {
    title: "Read the result",
    text: "A row means success. A SQLite exception means failure.",
    tone: "danger",
    branch: { code: "500", label: "Raw SQL + error" },
  },
  {
    title: "Set a readable cookie",
    text: "A match sets session=username without HttpOnly.",
    tone: "danger",
  },
  {
    title: "Show JSON + SQL",
    text: "ResultPanel renders the response and marks typed input in the SQL.",
    tone: "neutral",
  },
];

const V2_STEPS: FlowStep[] = [
  {
    title: "Receive JSON",
    text: "Read username and password from the request body.",
    tone: "neutral",
  },
  {
    title: "Validate input",
    text: "Username 3–20 [A-Za-z0-9_]; password 1–64 characters.",
    tone: "secure",
    branch: { code: "400", label: "Invalid input" },
  },
  {
    title: "Check rate limit",
    text: "Five failures lock that username for 30 seconds.",
    tone: "secure",
    branch: { code: "429", label: "Too many attempts" },
  },
  {
    title: "Parameterized SELECT",
    text: "Input is bound as data and cannot change the query.",
    tone: "secure",
  },
  {
    title: "Verify scrypt hash",
    text: "Unknown users use a dummy hash; compare is constant-time.",
    tone: "secure",
    branch: { code: "401", label: "Invalid username or password" },
  },
  {
    title: "Set HttpOnly cookie",
    text: "A random token with HttpOnly, SameSite=strict and Secure in production.",
    tone: "secure",
  },
];

const REQUEST_JSON = `{
  "username": "admin",
  "password": "Admin@123"
}`;

const V1_RESPONSE_JSON = `{
  "ok": true,
  "user": "admin",
  "sql": "SELECT id, username FROM users_v1 WHERE username='admin' AND password='Admin@123'",
  "message": "Login successful"
}`;

const SCHEMA_SQL = `CREATE TABLE IF NOT EXISTS users_v1 (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT);
CREATE TABLE IF NOT EXISTS users_v2 (id INTEGER PRIMARY KEY, username TEXT UNIQUE, salt TEXT, hash TEXT);
CREATE TABLE IF NOT EXISTS comments_v1 (id INTEGER PRIMARY KEY, body TEXT);
CREATE TABLE IF NOT EXISTS comments_v2 (id INTEGER PRIMARY KEY, body TEXT);`;

const V1_SQL_TEMPLATE =
  "SELECT id, username FROM users_v1 WHERE username='${username}' AND password='${password}'";

const SECURE_SQL = "SELECT id, username, salt, hash FROM users_v2 WHERE username = ?";

const COOKIE_CODE = `res.cookies.set("session", crypto.randomBytes(32).toString("hex"), {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 900,
});`;

const ATTACK_INPUT = `username: admin'--
password: x`;

const V1_FINAL_SQL =
  "SELECT id, username FROM users_v1 WHERE username='admin'--' AND password='x'";

const XSS_PAYLOAD = `<img src=x onerror="alert('XSS: '+document.cookie)">`;

const V1_RENDER = `<div dangerouslySetInnerHTML={{ __html: comment.body }} />`;
const V2_RENDER = `<div>{comment.body}</div>`;

const TEST_COMMANDS = `npm run dev
# in a second terminal
npm test`;

const RUN_COMMANDS = `npm install
npm install-scripts approve better-sqlite3
npm rebuild better-sqlite3
npm run dev`;

const RESET_COMMAND = "npm run reset-db";

export default function DocumentationPage() {
  return (
    <main className={styles.page} data-docs="true">
      <header className={styles.pageHeader}>
        <div className="container">
          <p className={styles.eyebrow}>LoginLab documentation</p>
          <h1 className={styles.title}>How this lab works</h1>
          <p className={styles.lede}>
            The request flow, the deliberate flaws, the controls, the tests and the limits.
          </p>
        </div>
      </header>

      <div className={`container ${styles.layout}`}>
        <TableOfContents sections={SECTIONS} />

        <article className={styles.content}>
          <DocSection id="overview" title="Overview">
            <p>
              This is a local security lab. Two versions of one login form run against the same
              dummy SQLite database. v1 is deliberately broken; v2 applies real defenses.
            </p>

            <div className={styles.compareGrid}>
              <div className={`${styles.compareCard} ${styles.compareV1}`}>
                <h3>v1 · Vulnerable</h3>
                <p>
                  String-built SQL, raw HTML comments, plain-text passwords, no rate limit and raw
                  database errors.
                </p>
                <p>
                  <Link href="/vulnerable">Open /vulnerable</Link>
                </p>
              </div>
              <div className={`${styles.compareCard} ${styles.compareV2}`}>
                <h3>v2 · Secure</h3>
                <p>
                  Allow-list validation, parameterized SQL, salted scrypt hashes, rate limiting,
                  generic errors, output encoding and HttpOnly cookies.
                </p>
                <p>
                  <Link href="/secure">Open /secure</Link>
                </p>
              </div>
            </div>

            <p>
              Both pages use the same UI components. The difference is the API route and how
              comments are rendered.
            </p>
            <p>
              Dummy logins: <strong>admin / Admin@123</strong> and{" "}
              <strong>alice / Alice#2026</strong>. Never use real credentials.
            </p>

            <Callout tone="warning" title="Localhost and dummy data only">
              <p>
                v1 is insecure on purpose. Run this app on your own machine and never point it at
                real accounts or data.
              </p>
            </Callout>
          </DocSection>

          <DocSection id="architecture" title="Architecture and request flow">
            <p>
              Stack: Next.js 15 App Router, TypeScript, better-sqlite3 and plain CSS. The lab pages
              are client components; the API routes run in Node.
            </p>

            <Flow steps={ARCH_STEPS} label="Architecture and login request flow" />

            <p>
              Comments use <code>GET</code>, <code>POST</code> and <code>DELETE</code> on{" "}
              <code>{"/api/{variant}/comments"}</code>. The panel loads on mount and reloads after
              every write.
            </p>

            <CodeBlock title="Login request" language="json" code={REQUEST_JSON} wrap />
            <CodeBlock title="v1 response" language="json" code={V1_RESPONSE_JSON} wrap />
            <p className={styles.note}>
              v2 returns the same shape without <code>sql</code>, so the UI shows a controls
              checklist instead.
            </p>
          </DocSection>

          <DocSection id="database" title="Database model">
            <p>
              The app uses one SQLite file, <code>lab.db</code>, in the project root.{" "}
              <code>getDb()</code> opens it once per Node process and seeds two users when{" "}
              <code>users_v1</code> is empty.
            </p>

            <CodeBlock title="Schema" language="sql" code={SCHEMA_SQL} wrap />

            <ul>
              <li>
                <strong>users_v1</strong> — demo users with plain-text passwords.
              </li>
              <li>
                <strong>users_v2</strong> — demo users with a salt and scrypt hash.
              </li>
              <li>
                <strong>comments_v1</strong> — comments rendered as raw HTML.
              </li>
              <li>
                <strong>comments_v2</strong> — comments rendered as text.
              </li>
            </ul>

            <p className={styles.note}>
              The file is disposable. Reset instructions are in How to run.
            </p>
          </DocSection>

          <DocSection id="v1-workflow" title="v1 login workflow">
            <p>The vulnerable route trusts input and asks SQLite to evaluate it.</p>

            <Flow steps={V1_STEPS} label="v1 login request flow" />

            <CodeBlock
              title="SQL string built in the route"
              language="sql"
              code={V1_SQL_TEMPLATE}
              wrap
            />

            <p>
              Because values are interpolated, quotes, comments and <code>UNION SELECT</code>{" "}
              change the query. The route returns <code>sql</code> so the UI can show what ran.
            </p>
            <ul>
              <li>
                Passwords live in <code>users_v1.password</code> as plain text.
              </li>
              <li>
                A successful login sets <code>session=username</code> without{" "}
                <code>HttpOnly</code>, so JavaScript can read it.
              </li>
              <li>
                SQLite exceptions return the SQL and raw error with HTTP 500.
              </li>
            </ul>
          </DocSection>

          <DocSection id="v2-workflow" title="v2 login workflow">
            <p>
              The secure route treats every value as data and exits early when a control fails.
            </p>

            <Flow steps={V2_STEPS} label="v2 login request flow" />

            <CodeBlock title="Parameterized query" language="sql" code={SECURE_SQL} wrap />
            <CodeBlock title="Session cookie" language="text" code={COOKIE_CODE} wrap />

            <p>
              The rate limiter is in memory: five failures lock one username for 30 seconds. The
              429 message includes the remaining seconds, and the login form disables its button
              until a live countdown reaches zero.
            </p>
            <p className={styles.note}>
              No SQL is returned, so the secure result panel shows the controls checklist instead.
            </p>
          </DocSection>

          <DocSection id="sql-injection" title="SQL injection walkthrough">
            <p>
              Type <code>admin&apos;--</code> as the username and <code>x</code> as the password.
              The preset chip only fills the form; press Log in to send it.
            </p>

            <CodeBlock title="Attack input" language="text" code={ATTACK_INPUT} wrap />
            <CodeBlock
              title="Final SQL sent to SQLite"
              language="sql"
              code={V1_FINAL_SQL}
              highlight={["admin'--"]}
              wrap
            />

            <ol>
              <li>
                <code>admin&apos;</code> closes the username string.
              </li>
              <li>
                <code>--</code> comments out the rest, including the password check.
              </li>
              <li>SQLite finds the admin row.</li>
              <li>
                The route sets the cookie and returns HTTP 200 with <code>ok: true</code>.
              </li>
            </ol>

            <p>
              The result panel labels this AUTH BYPASSED because the typed password is not one of
              the real dummy passwords. The SQL block highlights request input in red.
            </p>

            <Callout tone="danger" title="The password check is gone">
              <p>
                The secure route rejects the same username at validation with HTTP 400, before any
                query runs.
              </p>
            </Callout>
          </DocSection>

          <DocSection id="stored-xss" title="Stored XSS walkthrough">
            <p>Both comment endpoints store text. The difference is how the page renders it.</p>

            <CodeBlock title="XSS payload" language="text" code={XSS_PAYLOAD} wrap />

            <div className={styles.compareGrid}>
              <div className={`${styles.compareCard} ${styles.compareV1}`}>
                <h3>v1 · raw HTML</h3>
                <p>
                  The comment list uses dangerouslySetInnerHTML. The browser creates an img
                  element, x fails to load and onerror runs. The v1 cookie is readable by
                  JavaScript.
                </p>
              </div>
              <div className={`${styles.compareCard} ${styles.compareV2}`}>
                <h3>v2 · plain text</h3>
                <p>
                  React renders the same string as text, so no element is created. The cookie is
                  HttpOnly. Comments are also limited to 1–200 characters.
                </p>
              </div>
            </div>

            <CodeBlock title="v1 rendering" language="text" code={V1_RENDER} wrap />
            <CodeBlock title="v2 rendering" language="text" code={V2_RENDER} wrap />

            <p className={styles.note}>
              The rest of the app never injects server text as HTML. Only the vulnerable comment
              list uses dangerouslySetInnerHTML, on purpose.
            </p>

            <Callout tone="warning" title="Use dummy data">
              <p>
                Do not test XSS against real sessions or accounts. This lab runs on localhost with
                dummy users.
              </p>
            </Callout>
          </DocSection>

          <DocSection id="controls" title="Controls table">
            <p>
              Each row starts with a weakness in v1 and the control in v2, then the file that owns
              the change.
            </p>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <caption className="visually-hidden">
                  Weaknesses, vulnerable behavior, secure controls and files
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Weakness</th>
                    <th scope="col">v1</th>
                    <th scope="col">v2</th>
                    <th scope="col">File</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">SQL injection</th>
                    <td data-label="v1">Input is concatenated into SQL.</td>
                    <td data-label="v2">Parameterized query binds input as data.</td>
                    <td data-label="File">
                      <code>app/api/<wbr />vulnerable/<wbr />login/<wbr />route.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />login/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Information leak</th>
                    <td data-label="v1">Raw SQL and database errors are returned.</td>
                    <td data-label="v2">Generic messages only; no query details.</td>
                    <td data-label="File">
                      <code>app/api/<wbr />vulnerable/<wbr />login/<wbr />route.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />login/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Plain-text passwords</th>
                    <td data-label="v1">Passwords are stored in clear text.</td>
                    <td data-label="v2">Salted scrypt hash and salt.</td>
                    <td data-label="File">
                      <code>lib/db.ts</code>
                      <br />
                      <code>lib/auth.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Brute force</th>
                    <td data-label="v1">Unlimited attempts.</td>
                    <td data-label="v2">Five failures lock a username for 30 seconds.</td>
                    <td data-label="File">
                      <code>lib/auth.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />login/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Stored XSS</th>
                    <td data-label="v1">Comments render as raw HTML.</td>
                    <td data-label="v2">React text rendering and a 1–200 character limit.</td>
                    <td data-label="File">
                      <code>components/<wbr />lab/<wbr />CommentsPanel.tsx</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />comments/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Session cookie</th>
                    <td data-label="v1">session=username, no HttpOnly.</td>
                    <td data-label="v2">
                      Random token; HttpOnly, SameSite=strict, Secure in production.
                    </td>
                    <td data-label="File">
                      <code>app/api/<wbr />vulnerable/<wbr />login/<wbr />route.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />login/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Input validation</th>
                    <td data-label="v1">None.</td>
                    <td data-label="v2">
                      Username 3–20 [A-Za-z0-9_], password 1–64, comment 1–200.
                    </td>
                    <td data-label="File">
                      <code>lib/auth.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />login/<wbr />route.ts</code>
                      <br />
                      <code>app/api/<wbr />secure/<wbr />comments/<wbr />route.ts</code>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Security headers</th>
                    <td data-label="v1">None.</td>
                    <td data-label="v2">
                      nosniff, frame deny and no-referrer on /secure and secure APIs.
                    </td>
                    <td data-label="File">
                      <code>next.config.mjs</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </DocSection>

          <DocSection id="tests" title="Automated tests">
            <p>
              Start the app, then run the test runner in a second terminal. It prints a table and
              overwrites <code>tests/results.md</code>.
            </p>

            <CodeBlock title="Terminal" language="text" code={TEST_COMMANDS} wrap />

            <p className={styles.note}>
              BASE_URL defaults to http://127.0.0.1:3000. The runner needs the app running and
              reads lab.db with better-sqlite3 for the password-storage check.
            </p>

            <h3>What each test checks</h3>
            <ul className={styles.testList}>
              <li>
                <strong>Valid login</strong> — admin / Admin@123 is accepted by v2.
              </li>
              <li>
                <strong>Wrong password</strong> — admin / wrong is rejected.
              </li>
              <li>
                <strong>SQLi comment bypass</strong> — <code>admin&apos;--</code> is rejected by
                v2.
              </li>
              <li>
                <strong>SQLi tautology in username</strong> — <code>&apos; OR &apos;1&apos;=&apos;1&apos; --</code>{" "}
                is rejected.
              </li>
              <li>
                <strong>SQLi tautology in password</strong> — admin with{" "}
                <code>&apos; OR &apos;1&apos;=&apos;1</code> is rejected.
              </li>
              <li>
                <strong>SQLi UNION data leak</strong> — the password-reading payload is rejected.
              </li>
              <li>
                <strong>Broken input: single quote</strong> — v2 returns a generic error with no
                database syntax details.
              </li>
              <li>
                <strong>Oversized password (5000 chars)</strong> — v2 returns HTTP 400.
              </li>
              <li>
                <strong>Oversized comment (500 chars)</strong> — v2 returns HTTP 400; the real
                comment limit is 200.
              </li>
              <li>
                <strong>Brute force</strong> — six wrong alice passwords; v2 ends with HTTP 429
                after five failures.
              </li>
              <li>
                <strong>Password storage</strong> — a database dump shows plain text for v1 and a
                hash for v2.
              </li>
              <li>
                <strong>Stored XSS</strong> — manual check: v1 runs the alert, v2 shows the payload
                as text.
              </li>
            </ul>

            <p className={styles.note}>
              v1 results are recorded for comparison; the pass/fail column grades v2. The XSS row
              is manual and marked pass. Run against a fresh server for a clean rate-limit state.
            </p>
          </DocSection>

          <DocSection id="run" title="How to run">
            <p>Use Node.js 20 or newer. From the project root:</p>

            <CodeBlock title="Terminal" language="text" code={RUN_COMMANDS} wrap />

            <p>
              The app binds to <code>http://127.0.0.1:3000</code>. The database is created and
              seeded on the first request.
            </p>

            <p>To wipe the database, stop the app and run:</p>
            <CodeBlock title="Reset database" language="text" code={RESET_COMMAND} wrap />

            <Callout tone="info" title="Dummy logins">
              <p>
                <strong>admin / Admin@123</strong> and <strong>alice / Alice#2026</strong>.
              </p>
            </Callout>
          </DocSection>

          <DocSection id="limits" title="Known limits">
            <p>This is an educational demo, not a production template.</p>
            <ul>
              <li>Localhost only. v1 is insecure by design; do not deploy or expose it.</li>
              <li>
                The rate limiter is in memory per Node process. It resets on restart, is keyed by
                username and has no shared store or IP limit.
              </li>
              <li>
                The demo session cookie is not read or validated. There is no server-side session
                store, logout flow or expiry check.
              </li>
              <li>
                No CSRF tokens, MFA, password reset, audit logging or HTTPS. v2 adds three response
                headers on /secure and secure APIs; there is no CSP.
              </li>
              <li>
                Validation is deliberately small: usernames 3–20 [A-Za-z0-9_], passwords 1–64
                characters, comments 1–200 characters.
              </li>
              <li>
                SQLite is a local file with one synchronous connection per process; it is not tuned
                for concurrent production traffic.
              </li>
              <li>
                Automated tests need the app running, mutate rate-limit state and comments, and
                treat XSS as a manual check.
              </li>
              <li>
                better-sqlite3 is a native addon; install, approval and rebuild steps can fail
                without build tools.
              </li>
              <li>
                All accounts and comments are dummy data. The reset command deletes the database
                and reseeds the two users.
              </li>
            </ul>

            <Callout tone="danger" title="Do not reuse this as production auth">
              <p>
                Use a maintained auth library, real session storage, HTTPS and a threat model
                before shipping any login system.
              </p>
            </Callout>
          </DocSection>
        </article>
      </div>
    </main>
  );
}

function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <CopyAnchor id={id} label={title} />
      </div>
      {children}
    </section>
  );
}
