import type { ReactNode } from "react";
import { Icon } from "~/ui/elements/icons";

interface EmptyStateProps {
  icon: string;
  title: ReactNode;
  heading?: "h2" | "h3";
  status?: boolean;
  children: ReactNode;
  action?: ReactNode;
  actions?: ReactNode;
  id?: string;
}

export function EmptyState(props: EmptyStateProps) {
  const { icon, title, heading: Heading = "h3", status, children, actions } = props;

  return (
    <div className="empty">
      <span className="empty-tile" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <Heading id={props.id}>{title}</Heading>
      <p role={status ? "status" : undefined}>{children}</p>
      {props.action}
      {actions && <div className="empty-actions">{actions}</div>}
    </div>
  );
}
