"use client";

import { useState } from "react";
import CommentsPanel from "@/components/lab/CommentsPanel";
import LoginPanel from "@/components/lab/LoginPanel";
import ResultPanel from "@/components/lab/ResultPanel";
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

      <div className={`container ${styles.layout} ${styles.layoutNoAside}`}>
        <div className={styles.loginArea}>
          <LoginPanel variant="secure" onResult={setResult} />
        </div>

        <div className={styles.resultArea}>
          <ResultPanel variant="secure" result={result} />
        </div>

        <div className={styles.commentsArea}>
          <CommentsPanel variant="secure" />
        </div>
      </div>
    </main>
  );
}
