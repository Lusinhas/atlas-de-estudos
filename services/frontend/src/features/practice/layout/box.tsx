import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import { Line } from "./row";

interface HeadProps {
  title: ReactNode;
  meta?: ReactNode[];
}

interface EmptyProps {
  icon: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function BoxHead({ title, meta = [] }: HeadProps) {
  return (
    <header className="sheet-head">
      <h2>{title}</h2>
      <Line items={meta} />
    </header>
  );
}

export function Empty({ icon, title, children, actions }: EmptyProps) {
  return (
    <div className="empty">
      <span className="empty-tile" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <h3>{title}</h3>
      <p role="status">{children}</p>
      {actions}
    </div>
  );
}
