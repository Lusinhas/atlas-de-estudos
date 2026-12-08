import type { Tag } from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";

const glyphs = { pending: "dot", danger: "alert" } as const;

export function Mark({ tag }: { tag: Tag }) {
  return (
    <span className="editor-state" data-state={tag.state}>
      {tag.state === "done" ? (
        <span className="quiet-check" aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
      ) : (
        <Icon name={glyphs[tag.state]} size={16} />
      )}
      {tag.label}
    </span>
  );
}
