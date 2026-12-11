import type { ReactNode } from "react";

export type FrameProps = {
  kind: string;
  title?: string;
  tools?: ReactNode;
  note?: ReactNode;
  noteKey?: string | number;
  caption?: ReactNode;
  alt?: string;
  children: ReactNode;
  className?: string;
};

export function Frame({
  kind,
  title,
  tools,
  note,
  noteKey,
  caption,
  alt,
  children,
  className,
}: FrameProps) {
  const heading = title?.trim() ? title : undefined;
  const hasTools = present(tools);
  const hasNote = present(note);
  const hasCaption = present(caption);
  const classes = ["visual", kind ? `visual-${kind}` : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <figure
      className={classes}
      data-visual={kind || undefined}
      aria-label={heading ? undefined : alt || undefined}
    >
      {(heading || hasTools) && (
        <div className="visual-head">
          {heading && <span className="visual-title">{heading}</span>}
          {hasTools && <div className="visual-tools">{tools}</div>}
        </div>
      )}
      <div className="visual-stage">{children}</div>
      {hasNote && (
        <div className="visual-note">
          {noteKey !== undefined ? (
            <div key={noteKey} className="visual-note-body">
              {note}
            </div>
          ) : (
            note
          )}
        </div>
      )}
      {hasCaption && <figcaption className="visual-caption">{caption}</figcaption>}
    </figure>
  );
}

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}
