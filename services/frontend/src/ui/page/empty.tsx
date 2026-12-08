import type { ReactNode } from "react";
import { Icon } from "~/ui/elements/icons";

interface EmptyStateProps {
  icon: string;
  title: string;
  heading?: "h2" | "h3";
  children: ReactNode;
  actions?: ReactNode;
  id?: string;
}

export function EmptyState(props: EmptyStateProps) {
  const { icon, title, heading: Heading = "h3", children, actions } = props;

  return (
    <div className="empty">
      <span className="empty-tile" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <Heading id={props.id}>{title}</Heading>
      <p>{children}</p>
      {actions && <div className="empty-actions">{actions}</div>}
    </div>
  );
}
