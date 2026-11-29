import Callout, { type CalloutTone } from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import CodeBlock from "@/components/ui/CodeBlock";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "./lab.module.css";
import type { LabVariant, LoginResult } from "./types";

const REAL_PASSWORDS = new Set(["Admin@123", "Alice#2026"]);

type ControlId = "validation" | "rate" | "query" | "hash" | "errors" | "cookie";

const CONTROLS: { id: ControlId; label: string }[] = [
  { id: "validation", label: "Input validation" },
  { id: "rate", label: "Rate limit" },
  { id: "query", label: "Parameterized query" },
  { id: "hash", label: "Salted scrypt hash" },
  { id: "errors", label: "Generic errors" },
  { id: "cookie", label: "HttpOnly cookie" },
];

function appliedControls(status: number): ReadonlySet<ControlId> {
  if (status === 400) return new Set<ControlId>(["validation"]);
  if (status === 429) return new Set<ControlId>(["rate"]);
  if (status === 401) return new Set<ControlId>(["hash", "errors"]);
  if (status === 200) return new Set<ControlId>(CONTROLS.map((control) => control.id));
  return new Set<ControlId>();
}

function controlNote(status: number) {
  if (status === 400) return "Input validation rejected the request.";
  if (status === 429) return "Rate limiting blocked the request.";
  if (status === 401) return "The hash check and generic error blocked the request.";
  if (status === 200) return "All controls passed.";
  return "No control is mapped to this status.";
}

type Verdict = {
  tone: CalloutTone;
  title: string;
  detail: string;
};

function getVerdict(result: LoginResult): Verdict {
  const { status, body, request } = result;

  if (status === 0) {
    return {
      tone: "danger",
      title: "Network error",
      detail: "The request could not be sent. Is the lab server running?",
    };
  }

  if (status >= 500) {
    return {
      tone: "danger",
      title: "Server error",
      detail: "The request failed with HTTP 500. See the response body for the raw error.",
    };
  }

  if (body.ok === true) {
    if (!REAL_PASSWORDS.has(request.password)) {
      return {
        tone: "danger",
        title: "AUTH BYPASSED",
        detail: "The server accepted input that is not a real dummy password.",
      };
    }

    return {
      tone: "success",
      title: `Logged in as ${body.user || request.username || "unknown"}`,
      detail: "The typed password matches a real dummy account.",
    };
  }

  return {
    tone: "warning",
    title: "Login rejected",
    detail: body.message || "The server rejected the credentials.",
  };
}

export default function ResultPanel({
  variant,
  result,
}: {
  variant: LabVariant;
  result: LoginResult | null;
}) {
  const panelTone = variant === "vulnerable" ? styles.panelV1 : styles.panelV2;
  const verdict = result ? getVerdict(result) : null;

  return (
    <Card title="Result" className={`${styles.panel} ${panelTone}`}>
      <div className={styles.liveResult} aria-live="polite" aria-atomic="true">
        {!result ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>No request yet</p>
            <p>Submit the login form to see the status, timing and JSON body.</p>
          </div>
        ) : (
          <>
            <div className={styles.resultMeta}>
              {result.status > 0 ? (
                <StatusBadge status={result.status} />
              ) : (
                <span className="status-badge status-badge--danger">Network error</span>
              )}
              <span className={styles.responseTime}>
                <span className="visually-hidden">Response time: </span>
                {result.ms} ms
              </span>
            </div>

            {verdict ? (
              <Callout tone={verdict.tone} title={verdict.title}>
                <p>{verdict.detail}</p>
              </Callout>
            ) : null}
          </>
        )}
      </div>

      {result ? (
        <div className={styles.resultBody}>
          <CodeBlock title="Response" language="json" code={JSON.stringify(result.body, null, 2)} />

          {variant === "secure" ? <ControlsChecklist status={result.status} /> : null}

          {variant === "vulnerable" && typeof result.body.sql === "string" && result.body.sql ? (
            <CodeBlock
              title="SQL that ran"
              language="sql"
              code={result.body.sql}
              highlight={[result.request.username, result.request.password]}
              wrap
            />
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

function ControlsChecklist({ status }: { status: number }) {
  const applied = appliedControls(status);

  return (
    <div className={styles.controlsCard}>
      <h3 className={styles.controlsTitle}>Controls</h3>
      <p className={styles.controlsNote}>{controlNote(status)}</p>
      <ul className={styles.controlList}>
        {CONTROLS.map((control) => {
          const active = applied.has(control.id);

          return (
            <li
              key={control.id}
              className={`${styles.control}${active ? ` ${styles.controlApplied}` : ""}`}
            >
              <span className={styles.controlIcon} aria-hidden="true">
                {active ? <ControlCheckIcon /> : <ControlDotIcon />}
              </span>
              {control.label}
              {active ? <span className="visually-hidden"> — applied to this request</span> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ControlCheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  );
}

function ControlDotIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="3" fill="currentColor" />
    </svg>
  );
}
