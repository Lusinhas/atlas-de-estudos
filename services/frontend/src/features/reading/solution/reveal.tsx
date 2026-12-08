import type { ReactNode } from "react";
import { Icon, PanelSummary } from "~/ui/elements";

interface Props {
  open: string;
  close: string;
  icon?: string;
  children: ReactNode;
}

export function Reveal({ open, close, icon, children }: Props) {
  return (
    <details className="st-summary disclosure">
      <PanelSummary>
        {icon && <Icon name={icon} size={16} />}
        <span className="swap">
          <span>{open}</span>
          <span>{close}</span>
        </span>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">{children}</div>
    </details>
  );
}
