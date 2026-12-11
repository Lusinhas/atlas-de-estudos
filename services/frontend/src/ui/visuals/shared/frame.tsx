import type { ReactNode } from "react";
import { useAnimatedSize } from "~/ui/motion";

export type FrameProps = {
  kind: string;
  title?: string;
  tools?: ReactNode;
  stageKey?: string | number;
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
  stageKey,
  note,
  noteKey,
  caption,
  alt,
  children,
  className,
}: FrameProps) {
  const stageRef = useAnimatedSize<HTMLDivElement>(stageKey);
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
      <div ref={stageRef} className="visual-stage">
        {children}
      </div>
      {hasNote && <FrameNote note={note} noteKey={noteKey} />}
      {hasCaption && <figcaption className="visual-caption">{caption}</figcaption>}
    </figure>
  );
}

function FrameNote({ note, noteKey }: { note: ReactNode; noteKey?: string | number }) {
  const noteRef = useAnimatedSize<HTMLDivElement>(noteKey);

  return (
    <div ref={noteRef} className="visual-note">
      {noteKey !== undefined ? (
        <div key={noteKey} className="visual-note-body">
          {note}
        </div>
      ) : (
        note
      )}
    </div>
  );
}

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}
