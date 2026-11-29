import Link from "next/link";
import ButtonLink from "@/components/ui/ButtonLink";
import Callout from "@/components/ui/Callout";
import Card from "@/components/ui/Card";
import styles from "./page.module.css";

export const metadata = {
  title: "Vulnerable vs Secure Login",
  description:
    "Two versions of one login form: break the vulnerable one, then see the secure one resist SQL injection, XSS and brute force. Localhost and dummy data only.",
};

const FEATURES = [
  {
    title: "SQL injection",
    text: "Log in as admin without knowing the password.",
    href: "/vulnerable",
    linkLabel: "Open the vulnerable lab",
    tone: styles.iconDanger,
    Icon: DatabaseIcon,
  },
  {
    title: "Stored XSS",
    text: "Post a comment that runs script in every visitor's browser.",
    href: "/vulnerable",
    linkLabel: "Open the vulnerable lab",
    tone: styles.iconDanger,
    Icon: CodeIcon,
  },
  {
    title: "Password hashing",
    text: "See plain text become salted scrypt hashes at rest.",
    href: "/secure",
    linkLabel: "Open the secure lab",
    tone: styles.iconSuccess,
    Icon: KeyIcon,
  },
  {
    title: "Rate limiting",
    text: "Watch lockout kick in after repeated failed logins.",
    href: "/secure",
    linkLabel: "Open the secure lab",
    tone: styles.iconWarning,
    Icon: ClockIcon,
  },
];

const WEAKNESSES = [
  "SQL built by string concatenation",
  "Comments rendered as raw HTML",
  "Passwords stored in plain text",
  "No limit on login attempts",
  "Raw database errors exposed",
];

const CONTROLS = [
  "Parameterized SQL queries",
  "Comments encoded as text",
  "Salted scrypt password hashes",
  "Rate limiting and account lockout",
  "Generic error messages",
];

const STEPS = [
  { title: "Pick a version", text: "Open the vulnerable or the secure login page." },
  { title: "Try an attack", text: "Use a preset payload or type your own input." },
  { title: "Compare the response", text: "Read the status, timing and SQL in the JSON." },
];

const ROWS = [
  {
    attack: "SQL injection",
    v1: "Input is concatenated into the SQL string.",
    v2: "Parameterized queries keep input as data.",
  },
  {
    attack: "Info leak",
    v1: "Raw database errors and the query are returned.",
    v2: "Generic errors only; no query details.",
  },
  {
    attack: "Plain-text passwords",
    v1: "Passwords are stored readable in the database.",
    v2: "Salted scrypt hashes; plain text is never stored.",
  },
  {
    attack: "Brute force",
    v1: "Unlimited attempts, with no delay or lockout.",
    v2: "Attempt limit and account lockout.",
  },
  {
    attack: "XSS and Cookie theft",
    v1: "Stored HTML runs and can read document.cookie.",
    v2: "Comments are encoded; injected script never runs.",
  },
];

export default function Home() {
  return (
    <main className={styles.page}>
      <section id="hero" className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Cyber Security Lab Project
            </p>
            <h1 className={styles.heroTitle}>See how one login form gets hacked, then fixed.</h1>
            <p className={styles.heroText}>
              Both versions share the same form and dummy accounts. One can be broken with a
              quote; the other is built to resist.
            </p>
            <div className={styles.heroActions}>
              <ButtonLink href="/vulnerable" variant="danger">
                Try the vulnerable login
              </ButtonLink>
              <ButtonLink href="/secure" variant="success">
                See the secure version
              </ButtonLink>
              <Link href="/documentation" className={styles.docLink}>
                Read the documentation
              </Link>
            </div>
          </div>

          <aside className={styles.terminal} aria-hidden="true">
            <div className={styles.terminalBar}>
              <span className={styles.terminalDots}>
                <span className={`${styles.terminalDot} ${styles.terminalDotRed}`} />
                <span className={`${styles.terminalDot} ${styles.terminalDotAmber}`} />
                <span className={`${styles.terminalDot} ${styles.terminalDotGreen}`} />
              </span>
              <span className={styles.terminalPath}>POST /api/vulnerable/login</span>
            </div>
            <div className={styles.terminalBody}>
              <pre className={styles.terminalCode}>
                {"{\n  "}
                <span className={styles.tKey}>{'"ok"'}</span>
                {": "}
                <span className={styles.tBool}>true</span>
                {",\n  "}
                <span className={styles.tKey}>{'"user"'}</span>
                {": "}
                <span className={styles.tString}>{'"admin"'}</span>
                {",\n  "}
                <span className={styles.tKey}>{'"sql"'}</span>
                {": "}
                <span className={styles.tString}>{'"SELECT * FROM users_v1"'}</span>
                {"\n}"}
              </pre>
            </div>
            <div className={styles.terminalFoot}>
              <span className={styles.terminalBadge}>auth bypassed</span>
              <span>HTTP 200 · 14 ms</span>
            </div>
          </aside>
        </div>
      </section>

      <section id="what-you-can-try" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>What you can try</h2>
            <p className={styles.lede}>
              Every demo runs locally. Use the preset payloads, or type your own input.
            </p>
          </div>
          <div className={styles.featureGrid}>
            {FEATURES.map((feature) => {
              const Icon = feature.Icon;

              return (
                <Card key={feature.title} className={styles.featureCard}>
                  <span className={`${styles.featureIcon} ${feature.tone}`} aria-hidden="true">
                    <Icon />
                  </span>
                  <h3 className={styles.featureTitle}>{feature.title}</h3>
                  <p className={styles.featureText}>{feature.text}</p>
                  <Link href={feature.href} className={styles.cardLink}>
                    {feature.linkLabel}
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="before-and-after" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Before and after</h2>
            <p className={styles.lede}>The same form, hardened line by line.</p>
          </div>
          <div className={styles.compareGrid}>
            <article className={`${styles.compareCard} ${styles.compareV1}`}>
              <div className={styles.compareHead}>
                <span className={styles.versionTag}>v1</span>
                <h3 className={styles.compareTitle}>Vulnerable login</h3>
              </div>
              <ul className={styles.compareList}>
                {WEAKNESSES.map((item) => (
                  <li key={item} className={styles.compareItem}>
                    <span className={styles.compareIcon} aria-hidden="true">
                      <CrossIcon />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>

            <article className={`${styles.compareCard} ${styles.compareV2}`}>
              <div className={styles.compareHead}>
                <span className={styles.versionTag}>v2</span>
                <h3 className={styles.compareTitle}>Secure login</h3>
              </div>
              <ul className={styles.compareList}>
                {CONTROLS.map((item) => (
                  <li key={item} className={styles.compareItem}>
                    <span className={styles.compareIcon} aria-hidden="true">
                      <CheckIcon />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>How it works</h2>
            <p className={styles.lede}>Three steps, no setup.</p>
          </div>
          <ol className={styles.stepper}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="attack-to-defense" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Attack to defense</h2>
            <p className={styles.lede}>Each row is a real weakness in v1 and the control that stops it in v2.</p>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption className="visually-hidden">
                Attacks, vulnerable behavior and secure controls
              </caption>
              <thead>
                <tr>
                  <th scope="col">Attack</th>
                  <th scope="col" className={styles.colV1}>v1 behavior</th>
                  <th scope="col" className={styles.colV2}>v2 control</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.attack}>
                    <th scope="row">{row.attack}</th>
                    <td data-label="v1 behavior">{row.v1}</td>
                    <td data-label="v2 control">{row.v2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="safety" className={styles.section}>
        <div className="container">
          <h2 className={styles.safetyTitle}>Lab safety</h2>
          <div className={styles.safetyInner}>
            <Callout tone="warning" title="Educational lab only">
              <p>
                This app is intentionally insecure. Run it on localhost with dummy data only — never
                real credentials or data.
              </p>
            </Callout>
          </div>
        </div>
      </section>

      <section id="get-started" className={styles.ctaBand}>
        <div className={`container ${styles.ctaInner}`}>
          <div>
            <h2 className={styles.ctaTitle}>Ready to break it?</h2>
            <p className={styles.ctaText}>
              Open either lab and try the same attacks. Everything runs locally with dummy data.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <ButtonLink href="/vulnerable" variant="danger">
              Try the vulnerable login
            </ButtonLink>
            <ButtonLink href="/secure" variant="success">
              See the secure version
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}

function DatabaseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="12" r="4" />
      <path d="M11.5 12H21M17 12v3M20 12v2" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="13" r="7" />
      <path d="M12 10v3l2 2M9 3h6M12 3v2" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}
