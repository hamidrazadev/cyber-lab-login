import styles from "./docs.module.css";

export type FlowTone = "neutral" | "danger" | "secure";

export type FlowStep = {
  title: string;
  text: string;
  tone?: FlowTone;
  branch?: { code: string; label: string };
};

const TONE_CLASS: Record<FlowTone, string> = {
  neutral: styles.flowBoxNeutral,
  danger: styles.flowBoxDanger,
  secure: styles.flowBoxSecure,
};

export default function Flow({ steps, label }: { steps: FlowStep[]; label: string }) {
  return (
    <ol className={styles.flow} aria-label={label}>
      {steps.map((step, index) => (
        <li key={`${index}-${step.title}`} className={styles.flowStep}>
          <div className={styles.flowRow}>
            <div className={`${styles.flowBox} ${TONE_CLASS[step.tone ?? "neutral"]}`}>
              <span className={styles.flowNumber} aria-hidden="true">
                {index + 1}
              </span>
              <div className={styles.flowContent}>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            </div>

            {step.branch ? (
              <div className={styles.branch}>
                <span className={styles.branchLine} aria-hidden="true" />
                <div className={styles.exitBox}>
                  <strong className={styles.exitCode}>{step.branch.code}</strong>
                  <span>{step.branch.label}</span>
                </div>
              </div>
            ) : null}
          </div>

          {index < steps.length - 1 ? (
            <span className={styles.flowArrow} aria-hidden="true" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
