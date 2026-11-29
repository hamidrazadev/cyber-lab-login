"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PasswordField from "@/components/ui/PasswordField";
import PayloadChips, { type PayloadItem } from "@/components/ui/PayloadChips";
import TextField from "@/components/ui/TextField";
import styles from "./lab.module.css";
import type { LabVariant, LoginResponseBody, LoginResult } from "./types";

type LoginPanelProps = {
  variant: LabVariant;
  onResult: (result: LoginResult) => void;
};

function retrySeconds(message?: string) {
  const match = /try again in (\d+)s/i.exec(message ?? "");
  return match ? Number.parseInt(match[1], 10) : 0;
}

export default function LoginPanel({ variant, onResult }: LoginPanelProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [highlighted, setHighlighted] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const panelTone = variant === "vulnerable" ? styles.panelV1 : styles.panelV2;
  const actionVariant = variant === "vulnerable" ? "danger" : "success";
  const chipTitleId = `${variant}-attack-chips`;

  function fill(usernameValue: string, passwordValue: string) {
    setUsername(usernameValue);
    setPassword(passwordValue);
    setNotice("Payload loaded. Press Log in to send it.");
    setHighlighted(true);

    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setHighlighted(false), 1300);
  }

  function clearForm() {
    setUsername("");
    setPassword("");
    setNotice("");
    setHighlighted(false);
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || cooldown > 0) return;

    setLoading(true);
    setNotice("");
    setHighlighted(false);
    if (flashTimer.current) clearTimeout(flashTimer.current);

    const request = { username, password };
    const started = performance.now();

    try {
      const response = await fetch(`/api/${variant}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });

      let body: LoginResponseBody;
      try {
        body = (await response.json()) as LoginResponseBody;
      } catch {
        body = { ok: false, message: "The server did not return valid JSON." };
      }

      if (response.status === 429) {
        const seconds = retrySeconds(body.message);
        if (seconds > 0) setCooldown(seconds);
      }

      onResult({
        status: response.status,
        ms: Math.round(performance.now() - started),
        body,
        request,
      });
    } catch {
      onResult({
        status: 0,
        ms: Math.round(performance.now() - started),
        body: { ok: false, message: "Network error. Is the lab server running?" },
        request,
      });
    } finally {
      setLoading(false);
    }
  }

  const chips: PayloadItem[] = [
    {
      label: "Valid login",
      description: "Fills the real dummy account admin / Admin@123.",
      fill: () => fill("admin", "Admin@123"),
    },
    {
      label: "admin'--",
      description: "Fills a username that comments out the password check.",
      fill: () => fill("admin'--", "x"),
    },
    {
      label: "' OR '1'='1' --",
      description: "Fills a username tautology that makes the condition true.",
      fill: () => fill("' OR '1'='1' --", "x"),
    },
    {
      label: "Password tautology",
      description: "Keeps the admin username and makes the password condition true.",
      fill: () => fill("admin", "' OR '1'='1"),
    },
    {
      label: "UNION leak",
      description: "Fills a UNION SELECT payload that leaks a password.",
      fill: () => fill("' UNION SELECT 1, password FROM users_v1 --", "x"),
    },
    {
      label: "Broken quote",
      description: "Fills a single quote that breaks the SQL string.",
      fill: () => fill("'", "x"),
    },
  ];

  return (
    <Card title="Login" className={`${styles.panel} ${panelTone}`}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={`${styles.fields}${highlighted ? ` ${styles.fieldsFlash}` : ""}`}>
          <TextField
            id={`${variant}-username`}
            label="Username"
            value={username}
            onChange={setUsername}
            autoComplete="username"
          />
          <PasswordField
            id={`${variant}-password`}
            label="Password"
            value={password}
            onChange={setPassword}
          />
        </div>

        {notice ? (
          <p className={styles.payloadNotice} role="status">
            {notice}
          </p>
        ) : null}

        {cooldown > 0 ? (
          <p className={styles.cooldown} role="status" aria-live="polite">
            Too many attempts. Try again in {cooldown}s.
          </p>
        ) : null}

        <div className={styles.actions}>
          <Button
            type="submit"
            variant={actionVariant}
            loading={loading}
            disabled={cooldown > 0}
          >
            Log in
          </Button>
          <Button type="button" variant="ghost" onClick={clearForm} disabled={loading}>
            Clear
          </Button>
        </div>
      </form>

      <h3 id={chipTitleId} className={styles.chipTitle}>
        Try an attack (fills the form, does not send)
      </h3>
      <div role="group" aria-labelledby={chipTitleId}>
        <PayloadChips items={chips} />
      </div>
    </Card>
  );
}
