"use client";

import { Fragment, useId } from "react";

export type PayloadItem = {
  label: string;
  description: string;
  fill: () => void;
};

type PayloadChipsProps = { items: PayloadItem[] };

export default function PayloadChips({ items }: PayloadChipsProps) {
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <div className="chips">
      {items.map((item, index) => {
        const descriptionId = `${baseId}-payload-${index}`;

        return (
          <Fragment key={`${item.label}-${index}`}>
            <button
              type="button"
              className="chip"
              title={item.description}
              aria-describedby={descriptionId}
              onClick={item.fill}
            >
              {item.label}
            </button>
            <span id={descriptionId} className="visually-hidden">
              {item.description}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
