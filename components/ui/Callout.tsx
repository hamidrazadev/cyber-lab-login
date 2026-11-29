import type { ReactNode } from "react";

export type CalloutTone = "info" | "warning" | "danger" | "success";

type CalloutProps = {
  tone?: CalloutTone;
  title?: string;
  children: ReactNode;
};

export default function Callout({ tone = "info", title, children }: CalloutProps) {
  return (
    <div className={`callout callout--${tone}`}>
      <span className="callout__icon" aria-hidden="true">
        <CalloutIcon tone={tone} />
      </span>
      <div className="callout__content">
        {title ? <p className="callout__title">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}

function CalloutIcon({ tone }: { tone: CalloutTone }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (tone === "success") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.6 2.6L16 9.5" />
      </svg>
    );
  }

  if (tone === "danger") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9l6 6M15 9l-6 6" />
      </svg>
    );
  }

  if (tone === "warning") {
    return (
      <svg {...common}>
        <path d="M12 3.5L21 20H3L12 3.5Z" />
        <path d="M12 9.5v4M12 17h.01" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5h.01" />
    </svg>
  );
}
