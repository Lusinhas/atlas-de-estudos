import type { ReactNode } from "react";
import { Icon, PanelSummary } from "~/ui/elements";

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
    <details id={id} className="window st-readingpanel disclosure">
      <PanelSummary className="press-feedback">
        <span className="st-glyph">
          <Icon name={icon} size={18} />
        </span>
        <strong>{title}</strong>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="st-reading-body">{children}</div>
      </div>
    </details>
  );
}
