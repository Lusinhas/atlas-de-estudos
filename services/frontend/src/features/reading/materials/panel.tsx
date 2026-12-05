import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

export function Panel({
  title,
  icon,
  children,
  id,
}: {
  title: string;
  icon: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <details id={id} className="st-readingpanel st-box">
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
