import type { ReactNode } from "react";
import { AtlasIcon } from "~/ui/elements";

export function EditorBanner({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="editor-banner">
      <div className="editor-banner-copy">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      <div className="editor-banner-mark" aria-hidden="true">
        <AtlasIcon name="edit" size={64} />
      </div>
    </header>
  );
}
