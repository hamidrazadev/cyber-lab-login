const LABELS: Record<number, string> = {
  200: "OK",
  400: "Bad request",
  401: "Unauthorized",
  429: "Too many requests",
  500: "Server error",
};

type StatusBadgeProps = { status: number };

export default function StatusBadge({ status }: StatusBadgeProps) {
  const tone = status >= 500 ? "danger" : status >= 400 ? "warning" : "success";
  const fallback = status >= 500 ? "Server error" : status >= 400 ? "Request error" : "OK";
  const label = LABELS[status] ?? fallback;

  return <span className={`status-badge status-badge--${tone}`}>{status} {label}</span>;
}
