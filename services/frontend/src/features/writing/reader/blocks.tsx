import type { ReactNode } from "react";

interface SheetProps {
  kind: "instruction" | "source" | "theme";
  title?: string;
  children: ReactNode;
}

export function Sheet({ kind, title, children }: SheetProps) {
  if (!title) {
    return <div className="wr-lead">{children}</div>;
  }

  return (
    <article className="window wr-sheet" data-kind={kind}>
      <h3 className="window-title">{title}</h3>
      <div className="window-body">{children}</div>
    </article>
  );
}

export function Subject({ children }: { children: ReactNode }) {
  return (
    <div className="wr-subject">
      <span className="label">Tema</span>
      {children}
    </div>
  );
}
