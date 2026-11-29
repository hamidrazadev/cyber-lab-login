"use client";

import { useState } from "react";
import CommentsPanel from "@/components/lab/CommentsPanel";
import LoginPanel from "@/components/lab/LoginPanel";
import ResultPanel from "@/components/lab/ResultPanel";
import styles from "@/components/lab/lab.module.css";
import type { LoginResult } from "@/components/lab/types";

export default function VulnerablePage() {
  const [result, setResult] = useState<LoginResult | null>(null);

  return (
    <main className={`${styles.page} ${styles.vulnerable}`}>
      <header className={styles.pageHeader}>
        <div className="container">
          <span className={styles.variantBadge}>v1 Vulnerable</span>
          <h1 className={styles.title}>Vulnerable login</h1>
          <p className={styles.description}>
            A deliberately unsafe login form — try to get in without knowing the password.
          </p>
        </div>
      </header>

      <div className={`container ${styles.layout}`}>
        <div className={styles.loginArea}>
          <LoginPanel variant="vulnerable" onResult={setResult} />
        </div>

        <div className={styles.resultArea}>
          <ResultPanel variant="vulnerable" result={result} />
        </div>

        <div className={styles.commentsArea}>
          <CommentsPanel variant="vulnerable" />
        </div>

        <aside className={styles.asideArea} aria-label="What is wrong here?">
          <details className={styles.why} open>
            <summary className={styles.whySummary}>
              What is wrong here?
              <svg
                className={styles.whyChevron}
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <div className={styles.whyBody}>
              <ul className={styles.whyList}>
                <li>User input is concatenated into the SQL query, so a quote changes the query.</li>
                <li>Comments are rendered as raw HTML, so stored scripts run in every browser.</li>
                <li>Passwords are plain text and login attempts are unlimited.</li>
              </ul>
            </div>
          </details>
        </aside>
      </div>
    </main>
  );
}
