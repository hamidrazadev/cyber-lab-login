"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Callout from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import PayloadChips from "@/components/ui/PayloadChips";
import styles from "./lab.module.css";
import type { LabComment, LabVariant } from "./types";

const XSS_PAYLOAD = `<img src=x onerror="alert('XSS: '+document.cookie)">`;
const COMMENT_LIMIT = 200;
const NEAR_LIMIT = 180;

export default function CommentsPanel({ variant }: { variant: LabVariant }) {
  const [text, setText] = useState("");
  const [comments, setComments] = useState<LabComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [posting, setPosting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  const panelTone = variant === "vulnerable" ? styles.panelV1 : styles.panelV2;
  const actionVariant = variant === "vulnerable" ? "danger" : "success";
  const commentId = `${variant}-comment`;
  const counterId = `${variant}-comment-count`;
  const showLimit = variant === "secure";
  const nearLimit = text.length >= NEAR_LIMIT;

  const loadComments = useCallback(async () => {
    setLoadingComments(true);

    try {
      const response = await fetch(`/api/${variant}/comments`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("Unexpected response");

      const next = (data as LabComment[])
        .filter((comment) => typeof comment?.id === "number" && typeof comment?.body === "string")
        .sort((a, b) => b.id - a.id);

      setComments(next);
      setError("");
    } catch {
      setError("Could not load comments. Is the lab server running?");
    } finally {
      setLoadingComments(false);
    }
  }, [variant]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  async function handlePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (posting) return;

    setPosting(true);
    setError("");

    try {
      const response = await fetch(`/api/${variant}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });

      let data: { message?: string } = {};
      try {
        data = (await response.json()) as { message?: string };
      } catch {
        data = {};
      }

      if (!response.ok) {
        setError(
          typeof data.message === "string"
            ? data.message
            : `Could not post the comment (HTTP ${response.status}).`,
        );
        return;
      }

      setText("");
      await loadComments();
    } catch {
      setError("Could not reach the server. Is the lab running?");
    } finally {
      setPosting(false);
    }
  }

  async function clearAll() {
    if (clearing) return;

    setClearing(true);
    setError("");

    try {
      const response = await fetch(`/api/${variant}/comments`, { method: "DELETE" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await loadComments();
    } catch {
      setError("Could not clear the comments.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <Card title="Comments" className={`${styles.panel} ${panelTone}`}>
      {variant === "vulnerable" ? (
        <Callout tone="warning" title="Raw HTML is dangerous">
          <p>
            Every comment is inserted into this page with dangerouslySetInnerHTML. A stored
            payload runs in every visitor&apos;s browser.
          </p>
        </Callout>
      ) : (
        <Callout tone="success" title="Output is encoded">
          <p>Comments are rendered as text, so a payload is displayed but never executed.</p>
        </Callout>
      )}

      <form className={styles.commentsForm} onSubmit={handlePost} noValidate>
        <label className={styles.fieldLabel} htmlFor={commentId}>
          Comment
        </label>
        <textarea
          id={commentId}
          className={styles.textarea}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby={showLimit ? counterId : undefined}
          rows={3}
          placeholder="Write a comment…"
        />

        {showLimit ? (
          <p
            id={counterId}
            className={`${styles.counter}${nearLimit ? ` ${styles.counterNear}` : ""}`}
          >
            {text.length}/{COMMENT_LIMIT}
            <span className="visually-hidden"> characters</span>
          </p>
        ) : null}

        <PayloadChips
          items={[
            {
              label: "XSS image payload",
              description: "Fills the comment with an image onerror payload.",
              fill: () => setText(XSS_PAYLOAD),
            },
          ]}
        />

        <div className={styles.actions}>
          <Button type="submit" variant={actionVariant} loading={posting}>
            Post comment
          </Button>
          <Button type="button" variant="ghost" onClick={clearAll} loading={clearing}>
            Clear all comments
          </Button>
        </div>
      </form>

      {error ? (
        <div role="alert">
          <Callout tone="danger" title="Something went wrong">
            <p>{error}</p>
          </Callout>
        </div>
      ) : null}

      {loadingComments && comments.length === 0 ? (
        <p className={styles.emptyState}>Loading comments…</p>
      ) : comments.length === 0 ? (
        error ? null : (
          <p className={styles.emptyState}>No comments yet. Post one to see how it is stored.</p>
        )
      ) : (
        <ul className={styles.commentList} aria-label="Comments, newest first">
          {comments.map((comment) => (
            <li key={comment.id} className={styles.comment}>
              {variant === "vulnerable" ? (
                <div
                  className={styles.commentBody}
                  dangerouslySetInnerHTML={{ __html: comment.body }}
                />
              ) : (
                <div className={styles.commentBody}>{comment.body}</div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
