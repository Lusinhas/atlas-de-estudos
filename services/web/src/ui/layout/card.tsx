import type { ReactNode } from "react";
import { Link } from "react-router";

import { Difficulty } from "../metadata";
import { Icon } from "../symbols";

type CardProps = {
  to: string;
  title: ReactNode;
  metadata: (string | number | null | undefined | false)[];
  description?: ReactNode;
  action: string;
  difficulty?: string | null;
};

export function CatalogList({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <ul className="lessonRows" aria-label={label}>
      {children}
    </ul>
  );
}

export function CatalogCard({
  to,
  title,
  metadata,
  description,
  action,
  difficulty,
}: CardProps) {
  return (
    <li>
      <Link className="lessonRow" to={to} data-press-group="" viewTransition>
        <div className="lessonRowText">
          <div className="lessonCardMeta">
            {Array.from(new Set(metadata.filter(Boolean))).map((value) => (
              <span key={String(value)}>{value}</span>
            ))}
            {difficulty && (
              <span className="lessonLevel">
                <Difficulty value={difficulty} />
              </span>
            )}
          </div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        <span className="lessonRowAction" data-relief="">
          {action}
          <Icon name="arrow" size={16} />
        </span>
      </Link>
    </li>
  );
}
