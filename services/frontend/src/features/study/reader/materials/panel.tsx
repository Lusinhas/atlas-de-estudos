import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

export function Panel({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: ReactNode;
}) {
  return (
    <details className="st-readingpanel st-box">
      <summary>
        <span className="st-book">
          <Icon name={icon} size={16} />
        </span>
        <strong>{title}</strong>
        <Icon name="down" size={16} />
      </summary>
      <div>{children}</div>
    </details>
  );
}
