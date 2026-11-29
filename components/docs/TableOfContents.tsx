"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./docs.module.css";

export type TocSection = { id: string; label: string };

export default function TableOfContents({ sections }: { sections: TocSection[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-88px 0px -62% 0px", threshold: 0 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  function renderList() {
    return (
      <ol className={styles.tocList}>
        {sections.map((section) => {
          const active = section.id === activeId;

          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`${styles.tocLink}${active ? ` ${styles.tocLinkActive}` : ""}`}
                aria-current={active ? "location" : undefined}
                onClick={() => {
                  if (detailsRef.current) detailsRef.current.open = false;
                }}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <nav className={styles.toc} aria-label="On this page">
      <details className={styles.tocMobile} ref={detailsRef}>
        <summary className={styles.tocSummary}>
          On this page
          <svg
            className={styles.tocChevron}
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
        {renderList()}
      </details>

      <div className={styles.tocDesktop}>
        <p className={styles.tocTitle}>On this page</p>
        {renderList()}
      </div>
    </nav>
  );
}
