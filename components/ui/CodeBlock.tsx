"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Button from "./Button";

export type CodeLanguage = "json" | "sql" | "text";

type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  title?: string;
  wrap?: boolean;
};

// Escape before highlighting: every character of the source is neutralised
// first, then our own token spans are inserted around substrings.
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// A quoted string cannot contain a quote entity, so key matching cannot
// backtrack across a closing quote into the next key.
const QUOTED = String.raw`&quot;(?:\\.|&(?!quot;)|[^&\\])*?&quot;`;

const JSON_RE = new RegExp(
  String.raw`(${QUOTED})(\s*:)|(${QUOTED})|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|\b(true|false|null)\b`,
  "g",
);

const SQL_SINGLE = String.raw`&apos;(?:[^&]|&(?!apos;))*?&apos;`;
const SQL_DOUBLE = String.raw`&quot;(?:[^&]|&(?!quot;))*?&quot;`;

const SQL_RE = new RegExp(
  String.raw`(--[^\n]*)|(${SQL_SINGLE})|(${SQL_DOUBLE})|\b(SELECT|FROM|WHERE|AND|OR|UNION|INSERT|INTO|VALUES)\b`,
  "gi",
);

function highlightJson(escaped: string) {
  return escaped.replace(JSON_RE, (match, key, colon, str, num, literal) => {
    if (key) return `<span class="tok-key">${key}</span>${colon}`;
    if (str) return `<span class="tok-string">${str}</span>`;
    if (num) return `<span class="tok-number">${num}</span>`;
    if (literal) {
      const cls = literal === "null" ? "tok-null" : "tok-boolean";
      return `<span class="${cls}">${literal}</span>`;
    }
    return match;
  });
}

function highlightSql(escaped: string) {
  return escaped.replace(SQL_RE, (match, comment, single, double, keyword) => {
    if (comment) return `<span class="tok-comment">${comment}</span>`;
    if (single || double) return `<span class="tok-string">${single ?? double}</span>`;
    if (keyword) return `<span class="tok-keyword">${keyword}</span>`;
    return match;
  });
}

function highlight(code: string, language: CodeLanguage) {
  const escaped = escapeHtml(code);
  if (language === "json") return highlightJson(escaped);
  if (language === "sql") return highlightSql(escaped);
  return escaped;
}

export default function CodeBlock({ code, language = "json", title, wrap = false }: CodeBlockProps) {
  const [wrapped, setWrapped] = useState(wrap);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const highlighted = useMemo(() => highlight(code, language), [code, language]);
  const heading = title || language.toUpperCase();

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState("idle"), 2000);
  }

  return (
    <div className="code-block">
      <div className="code-block__header">
        <span className="code-block__title">{heading}</span>
        <div className="code-block__actions">
          <Button variant="ghost" onClick={copy}>
            {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}
          </Button>
          <Button
            variant="ghost"
            aria-pressed={wrapped}
            title={wrapped ? "Turn off line wrapping" : "Turn on line wrapping"}
            onClick={() => setWrapped((value) => !value)}
          >
            Wrap
          </Button>
        </div>
      </div>
      <span className="visually-hidden" role="status" aria-live="polite">
        {copyState === "copied" ? "Copied to clipboard" : copyState === "error" ? "Copy failed" : ""}
      </span>
      <pre
        className={`code-block__body${wrapped ? " is-wrap" : ""}`}
        tabIndex={0}
        aria-label={`${heading} code`}
      >
        <code dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
}
