import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";

export function SectionTitle({
  children,
  detail,
}: {
  children: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <header className="section-head">
      <h2>{children}</h2>
      {detail && <p>{detail}</p>}
    </header>
  );
}

export function WritingTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="pr-tool-title">
      <i>
        <AtlasIcon name="edit" size={18} />
      </i>
      {children}
    </h2>
  );
}
