import { PencilLine } from "lucide-react";
import type { ReactNode } from "react";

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
        <PencilLine size={20} strokeWidth={1.8} aria-hidden="true" />
      </i>
      {children}
    </h2>
  );
}
