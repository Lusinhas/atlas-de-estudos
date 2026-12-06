import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <header className="pr-section">
      <h2>{children}</h2>
    </header>
  );
}

export function WritingTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="pr-tool-title">
      <i>
        <AtlasIcon name="edit" size={20} />
      </i>
      {children}
    </h2>
  );
}
