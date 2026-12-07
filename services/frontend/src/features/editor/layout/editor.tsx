import type { PageProps } from "~/application/routing";
import { Account, Login } from "~/features/editor/account";
import { RecordForm } from "~/features/editor/detail";
import { Hints } from "~/features/editor/hints";
import { Audit } from "~/features/editor/history";
import { Catalog } from "~/features/editor/records";
import { type EditorState, resources } from "~/features/editor/session";
import { Students } from "~/features/editor/students";
import { Transfer } from "~/features/editor/transfer";
import { Utilities } from "~/features/editor/utilities";
import { Dashboard } from "./dashboard";
import { Shell } from "./shell";

export function Editor({ data }: PageProps) {
  const state = data as EditorState;

  if (!state.token) {
    return <Login />;
  }

  if (!state.section) {
    return <Dashboard state={state} />;
  }

  return (
    <Shell state={state}>
      <Content state={state} token={state.token} />
    </Shell>
  );
}

function Content({ state, token }: { state: EditorState; token: string }) {
  const { section, mode, id } = state;

  if (section === "auditoria") {
    return <Audit state={state} />;
  }

  if (section === "estudantes" && state.students) {
    return <Students catalog={state.students} token={token} term={state.term} />;
  }

  if (section === "transferir") {
    return <Transfer token={token} />;
  }

  if (section === "conta") {
    return <Account token={token} />;
  }

  if (mode === "pistas") {
    return <Hints state={state} />;
  }

  if (!resources[section]) {
    return (
      <a className="button" href="/admin">
        Voltar à área editorial
      </a>
    );
  }

  return id ? (
    <RecordForm state={state} />
  ) : (
    <Catalog state={state}>
      <Utilities state={state} />
    </Catalog>
  );
}
