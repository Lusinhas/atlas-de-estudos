import type { ReactElement } from "react";
import type { PageProps } from "~/application/routing";
import { Account, Login } from "~/features/editor/account";
import { SiteIdentity } from "~/features/editor/brand";
import { RecordForm } from "~/features/editor/detail";
import { Exports } from "~/features/editor/exports";
import { Hints } from "~/features/editor/hints";
import { Audit } from "~/features/editor/history";
import { Overview } from "~/features/editor/overview";
import { Catalog } from "~/features/editor/records";
import { type EditorState, resources } from "~/features/editor/session";
import { Policies, Students } from "~/features/editor/students";
import { Imports } from "~/features/editor/transfer";
import { Utilities } from "~/features/editor/utilities";
import { SiteSections } from "~/features/editor/visibility";
import { Shell } from "./shell";

type View = (state: EditorState, token: string) => ReactElement | null;

const tools: Record<string, View> = {
  "": (state) => <Overview state={state} />,
  auditoria: (state) => <Audit state={state} />,
  estudantes: (state, token) =>
    state.students ? (
      <Students catalog={state.students} token={token} term={state.term} />
    ) : null,
  politicas: (state, token) =>
    state.settings ? <Policies settings={state.settings} token={token} /> : null,
  secoes: (state, token) =>
    state.sections ? <SiteSections sections={state.sections} token={token} /> : null,
  identidade: (state, token) =>
    state.identity ? <SiteIdentity identity={state.identity} token={token} /> : null,
  transferir: (_, token) => (
    <>
      <Imports token={token} />
      <Exports token={token} />
    </>
  ),
  conta: (state) => <Account state={state} />,
};

export function Editor({ data }: PageProps) {
  const state = data as EditorState;

  if (!state.token) {
    return <Login />;
  }

  return <Shell state={state}>{content(state, state.token)}</Shell>;
}

function content(state: EditorState, token: string) {
  const view = tools[state.section];

  if (view) {
    return view(state, token);
  }

  if (state.mode === "pistas") {
    return <Hints state={state} />;
  }

  if (!resources[state.section]) {
    return (
      <a className="button" href="/admin">
        Voltar à área editorial
      </a>
    );
  }

  return state.id ? (
    <RecordForm state={state} />
  ) : (
    <Catalog state={state}>
      <Utilities state={state} />
    </Catalog>
  );
}
