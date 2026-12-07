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

  return (
    <div className="wrap page editor editor-shell">
      <Trail steps={steps(state, key)} />
      <div className="editor-console">
        <div className="editor-side">
          <EditorNav state={state} />
          <EditorAccount state={state} compact />
        </div>
        <div className="editor-main">
          <PageHeader {...intro(state, key)}>
            <Actions state={state} />
          </PageHeader>
          {children}
        </div>
      </div>
    </div>
  );
}
