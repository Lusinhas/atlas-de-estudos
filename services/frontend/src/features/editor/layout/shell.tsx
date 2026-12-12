import { type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { createHref, type Section } from "~/features/editor/navigation";
import { CreateMenu } from "~/features/editor/overview/create";
import { Purge } from "~/features/editor/purge";
import type { EditorState } from "~/features/editor/session";
import { SettingsFrame, SettingsHead } from "~/features/identity/settings";
import { watchTeamSignOut } from "~/features/identity/staff";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { paintTabs } from "~/ui/marks";
import { creates, heading, purgeable, questionRecord } from "./heading";

interface ShellProps {
  state: EditorState;
  children: ReactNode;
}

export function Shell({ state, children }: ShellProps) {
  const { name } = useSite();
  const head = heading(state);

  useEffect(() => {
    document.title = `${head.title} · Área editorial · ${name}`;
  }, [head.title, name]);
  useEffect(() => watchTeamSignOut(state.token ?? ""), [state.token]);

  return (
    <SettingsFrame wide>
      <SettingsHead
        title={head.title}
        description={head.description}
        trail={head.trail}
        titleId="editor-title"
        actions={<Actions state={state} />}
      >
        {questionRecord(state) && <QuestionTabs state={state} />}
      </SettingsHead>
      <div className="editor-main" data-area={head.area}>
        {children}
      </div>
    </SettingsFrame>
  );
}

function Actions({ state }: { state: EditorState }) {
  if (!state.section) {
    return <CreateMenu />;
  }

  if (!creates(state)) {
    return null;
  }

  return (
    <>
      {purgeable(state) && (
        <Purge
          section={state.section}
          total={state.total ?? 0}
          token={state.token ?? ""}
        />
      )}
      <a className="button primary" href={createHref(state.section as Section)}>
        <Icon name="plus" size={20} />
        Criar registro
      </a>
    </>
  );
}

function QuestionTabs({ state }: { state: EditorState }) {
  const record = `/admin/questoes/${encodeURIComponent(state.id)}`;
  const hints = state.mode === "pistas";
  const rail = useRef<HTMLElement>(null);

  useLayoutEffect(() => (rail.current ? paintTabs(rail.current) : undefined), []);

  return (
    <nav
      ref={rail}
      className="tabs editor-tabs"
      data-tab-strip
      aria-label="Partes da questão"
    >
      <a href={record} aria-current={hints ? undefined : "page"}>
        <Icon name="edit" size={16} />
        Registro
      </a>
      <a href={`${record}/pistas`} aria-current={hints ? "page" : undefined}>
        <Icon name="note" size={16} />
        Pistas
      </a>
    </nav>
  );
}
