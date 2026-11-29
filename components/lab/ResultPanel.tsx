import Callout, { type CalloutTone } from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import CodeBlock from "@/components/ui/CodeBlock";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "./lab.module.css";
import type { LabVariant, LoginResult } from "./types";

const REAL_PASSWORDS = new Set(["Admin@123", "Alice#2026"]);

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
      {!result ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No request yet</p>
          <p>Submit the login form to see the status, timing and JSON body.</p>
        </div>
      ) : (
        <div className={styles.resultBody}>
          <div className={styles.liveResult} aria-live="polite" aria-atomic="true">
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
          </div>

          <CodeBlock title="Response" language="json" code={JSON.stringify(result.body, null, 2)} />

          {typeof result.body.sql === "string" && result.body.sql ? (
            <CodeBlock
              title="SQL that ran"
              language="sql"
              code={result.body.sql}
              highlight={[result.request.username, result.request.password]}
              wrap
            />
          ) : null}
        </div>
      )}
    </Card>
  );
}
