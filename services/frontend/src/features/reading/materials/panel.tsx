import type { ReactNode } from "react";
import { Icon, PanelSummary } from "~/ui/elements";

interface Props {
  title: string;
  icon: string;
  children: ReactNode;
  id?: string;
}

export function Panel({ title, icon, children, id }: Props) {
  return (
    <details id={id} className="st-panel st-readingpanel disclosure">
      <PanelSummary>
        <span className="st-index" aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>
        <strong>{title}</strong>
        <span className="st-fold" aria-hidden="true">
          <Icon name="down" size={16} />
        </span>
      </PanelSummary>
      <div className="disclosure-content">
        <div className="st-reading-body">{children}</div>
      </div>
    </details>
  );
}
