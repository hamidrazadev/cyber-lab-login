import type { ReactNode } from "react";

type CardProps = {
  title?: string;
  className?: string;
  children: ReactNode;
};

export default function Card({ title, className, children }: CardProps) {
  return (
    <div className={`ui-card${className ? ` ${className}` : ""}`}>
      {title ? <h2 className="ui-card__title">{title}</h2> : null}
      {children}
    </div>
  );
}
