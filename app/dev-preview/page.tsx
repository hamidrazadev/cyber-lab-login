"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Callout from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import CodeBlock from "@/components/ui/CodeBlock";
import PasswordField from "@/components/ui/PasswordField";
import PayloadChips from "@/components/ui/PayloadChips";
import StatusBadge from "@/components/ui/StatusBadge";
import TextField from "@/components/ui/TextField";

const jsonSample = JSON.stringify(
  {
    ok: false,
    user: null,
    sql: "SELECT * FROM users WHERE username = '<script>alert(1)</script>'",
    message: 'Invalid "input" & retry',
    error: { code: 400, retry: false, attempts: null, wait: 1.5 },
  },
  null,
  2,
);

const sqlSample = `SELECT id, username, password
FROM users_v1
WHERE username = 'admin' OR '1'='1' -- tautology in the username
AND active = 1`;

const textSample = `Raw <text> & quotes "stay" safe.\nNo markup is interpreted here.`;

const row = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "var(--space-2)",
} as const;

const stack = {
  display: "grid",
  gap: "var(--space-4)",
  maxWidth: "32rem",
} as const;

export default function DevPreviewPage() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [comment, setComment] = useState("");

  return (
    <main>
      <h1>UI components</h1>
      <p className="mute">Temporary Sprint 1 preview. Remove this route in Sprint 6.</p>

      <Card title="Buttons">
        <div style={row}>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="success">Success</Button>
          <Button variant="ghost">Ghost</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Logging in…</Button>
        </div>
      </Card>

      <Card title="Status badges">
        <div style={row}>
          <StatusBadge status={200} />
          <StatusBadge status={400} />
          <StatusBadge status={401} />
          <StatusBadge status={429} />
          <StatusBadge status={500} />
        </div>
      </Card>

      <Card title="Fields">
        <div style={stack}>
          <TextField
            id="preview-username"
            label="Username"
            value={username}
            onChange={setUsername}
            autoComplete="username"
            hint="Hints sit below the input and are linked with aria-describedby."
          />
          <TextField
            id="preview-comment"
            label="Comment"
            value={comment}
            onChange={setComment}
          />
          <PasswordField
            id="preview-password"
            label="Password"
            value={password}
            onChange={setPassword}
          />
        </div>
        <p className="mute" style={{ marginTop: "var(--space-5)", marginBottom: "var(--space-2)" }}>
          Payload chips only fill the fields. They never call an API.
        </p>
        <PayloadChips
          items={[
            {
              label: "admin'--",
              description: "Fills the username with a comment-out login payload.",
              fill: () => setUsername("admin'--"),
            },
            {
              label: "' OR '1'='1' --",
              description: "Fills the username with a tautology payload.",
              fill: () => setUsername("' OR '1'='1' --"),
            },
          ]}
        />
        <PayloadChips
          items={[
            {
              label: "XSS payload",
              description: "Fills the comment with a stored XSS image payload.",
              fill: () => setComment('<img src=x onerror="alert(1)">'),
            },
          ]}
        />
      </Card>

      <Card title="Code blocks">
        <CodeBlock title="JSON response (scroll)" language="json" code={jsonSample} />
        <CodeBlock title="JSON response (wrapped)" language="json" code={jsonSample} wrap />
        <CodeBlock title="SQL query" language="sql" code={sqlSample} />
        <CodeBlock title="Plain text" language="text" code={textSample} />
      </Card>

      <Card title="Callouts">
        <Callout tone="info" title="Info">
          <p>The lab runs on localhost only, with dummy accounts.</p>
        </Callout>
        <Callout tone="warning" title="Warning">
          <p>Payloads are stored as-is in the vulnerable variant.</p>
        </Callout>
        <Callout tone="danger" title="Danger">
          <p>Never point this lab at real credentials or data.</p>
        </Callout>
        <Callout tone="success" title="Success">
          <p>The secure variant rejected the request.</p>
        </Callout>
      </Card>
    </main>
  );
}
