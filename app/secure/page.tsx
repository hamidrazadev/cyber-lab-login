"use client";

import { useState } from "react";
import CommentsPanel from "@/components/lab/CommentsPanel";
import LoginPanel from "@/components/lab/LoginPanel";
import ResultPanel from "@/components/lab/ResultPanel";
import Callout from "@/components/ui/Callout";
import styles from "@/components/lab/lab.module.css";
import type { LoginResult } from "@/components/lab/types";

export default function SecurePage() {
  const [result, setResult] = useState<LoginResult | null>(null);

  return (
    <main className={`${styles.page} ${styles.secure}`}>
      <header className={styles.pageHeader}>
        <div className="container">
          <span className={styles.variantBadge}>v2 Secure</span>
          <h1 className={styles.title}>Secure login</h1>
          <p className={styles.description}>
            The same form hardened with validation, hashing, rate limiting and output encoding.
          </p>
        </div>
      </header>

      <div className={`container ${styles.layout}`}>
        <div className={styles.loginArea}>
          <LoginPanel variant="secure" onResult={setResult} />
        </div>

        <div className={styles.resultArea}>
          <ResultPanel variant="secure" result={result} />
        </div>

        <div className={styles.commentsArea}>
          <CommentsPanel variant="secure" />
        </div>

        <aside className={styles.asideArea} aria-label="Why this is safe">
          <Callout tone="success" title="Why this is safe">
            <ul className={styles.whyList}>
              <li>Parameterized queries keep input as data, so quotes cannot change the SQL.</li>
              <li>
                Passwords are salted scrypt hashes, and errors never reveal whether a user exists.
              </li>
              <li>Validation, rate limiting and an HttpOnly cookie close the remaining gaps.</li>
            </ul>
          </Callout>
        </aside>
      </div>
    </main>
  );
}
