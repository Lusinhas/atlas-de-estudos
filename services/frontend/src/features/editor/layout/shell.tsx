import type { ReactNode } from "react";
import { EditorAccount } from "~/features/editor/account";
import { EditorNav, section, Trail } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session";
import { PageHeader } from "~/ui/elements";
import { Actions, intro, steps } from "./heading";

export function Shell({
  state,
  children,
}: {
  state: EditorState;
  children: ReactNode;
}) {
  const key = section(state);
  const { area, ...heading } = intro(state, key);

  return (
    <div className="wrap page editor editor-shell" data-area={area}>
      <Trail steps={steps(state, key)} />
      <PageHeader {...heading}>
        <Actions state={state} />
      </PageHeader>
      <EditorNav state={state} />
      <div className="editor-main">{children}</div>
      <EditorAccount state={state} compact />
    </div>
  );
}
