"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Button from "./Button";

export type CodeLanguage = "json" | "sql" | "text";

type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  title?: string;
  wrap?: boolean;
  /** Substrings to mark as user-supplied input (SQL only). Values shorter than 2 characters are ignored. */
  highlight?: string[];
};

type Segment = { text: string; cls?: string; mark?: boolean };
type Range = { start: number; end: number; cls?: string };

const JSON_RE =
  /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|(-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|\b(true|false|null)\b/g;

const SQL_RE =
  /(--[^\n]*)|('(?:''|[^'])*')|("(?:""|[^"])*")|\b(SELECT|FROM|WHERE|AND|OR|UNION|INSERT|INTO|VALUES)\b/gi;

function tokenize(
  text: string,
  regex: RegExp,
  classify: (match: RegExpMatchArray) => string | undefined,
) {
  const ranges: Range[] = [];
  regex.lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    if (match.index === undefined) continue;
    const cls = classify(match);
    if (cls) ranges.push({ start: match.index, end: match.index + match[0].length, cls });
  }

  return ranges;
}

function markRanges(text: string, values: string[]) {
  const ranges: Range[] = [];
  const unique = [...new Set(values.filter((value) => value.length >= 2))];

  for (const value of unique) {
    let from = 0;
    while (from <= text.length - value.length) {
      const at = text.indexOf(value, from);
      if (at === -1) break;
      ranges.push({ start: at, end: at + value.length });
      from = at + value.length;
    }
  }

  return ranges;
}

// Every token becomes a React text node, so server text is escaped by React.
// No raw HTML is injected.
function buildSegments(text: string, tokens: Range[], marks: Range[]) {
  const points = new Set<number>([0, text.length]);
  for (const range of [...tokens, ...marks]) {
    points.add(range.start);
    points.add(range.end);
  }

  const sorted = [...points].sort((a, b) => a - b);
  const segments: Segment[] = [];
  let tokenIndex = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];
    if (start >= end) continue;

    while (tokenIndex < tokens.length && tokens[tokenIndex].end <= start) tokenIndex++;
    const token =
      tokenIndex < tokens.length &&
      tokens[tokenIndex].start <= start &&
      tokens[tokenIndex].end >= end
        ? tokens[tokenIndex]
        : null;

    const marked = marks.some((mark) => mark.start <= start && mark.end >= end);
    const next: Segment = {
      text: text.slice(start, end),
      cls: token?.cls,
      mark: marked || undefined,
    };
    const previous = segments[segments.length - 1];

    if (previous && previous.cls === next.cls && Boolean(previous.mark) === Boolean(next.mark)) {
      previous.text += next.text;
    } else {
      segments.push(next);
    }
  }

  return segments;
}

const classifyJson = (match: RegExpMatchArray) =>
  match[1] ? "tok-key" : match[2] ? "tok-string" : match[3] ? "tok-number" : match[4] === "null" ? "tok-null" : "tok-boolean";

const classifySql = (match: RegExpMatchArray) =>
  match[1] ? "tok-comment" : match[2] || match[3] ? "tok-string" : "tok-keyword";

function highlight(code: string, language: CodeLanguage, values?: string[]) {
  if (language === "json") {
    return buildSegments(code, tokenize(code, JSON_RE, classifyJson), []);
  }

  if (language === "sql") {
    return buildSegments(
      code,
      tokenize(code, SQL_RE, classifySql),
      values?.length ? markRanges(code, values) : [],
    );
  }

  return code ? [{ text: code }] : [];
}

export default function CodeBlock({
  code,
  language = "json",
  title,
  wrap = false,
  highlight: highlightValues,
}: CodeBlockProps) {
  const [wrapped, setWrapped] = useState(wrap);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const segments = useMemo(
    () => highlight(code, language, highlightValues),
    [code, language, highlightValues],
  );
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
        <code>
          {segments.map((segment, index) => {
            const content = segment.mark ? (
              <mark className="tok-input">{segment.text}</mark>
            ) : (
              segment.text
            );

            return segment.cls ? (
              <span key={index} className={segment.cls}>
                {content}
              </span>
            ) : (
              <Fragment key={index}>{content}</Fragment>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
