import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface BlankProps {
  icon: string;
  title: string;
  children: ReactNode;
}

export function Blank({ icon, title, children }: BlankProps) {
  return (
    <div className="settings-rows">
      <div className="empty">
        <span className="empty-tile" aria-hidden="true">
          <Icon name={icon} size={20} />
        </span>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </div>
  );
}
