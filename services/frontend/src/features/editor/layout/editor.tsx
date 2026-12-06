import type { PageProps } from "~/application/routing";
import { Audit } from "~/features/editor/history";
import { EditorTabs, sections } from "~/features/editor/navigation";
import { Catalog, Hints, RecordForm } from "~/features/editor/records";
import { Account, type EditorState, Login, resources } from "~/features/editor/session";
import { Students } from "~/features/editor/students";
import { Transfer } from "~/features/editor/transfer";
import { PageHeader } from "~/ui/elements";
import { Dashboard, EditorAccount } from "./dashboard";
import { Utilities } from "./utilities";

export function Editor({ data }: PageProps) {
  const state = data as EditorState;
  const { section, token, mode, id } = state;
  if (!token) {
    return <Login />;
  }

  const home = !section;
  const description = home
    ? "Administre os conteúdos e as publicações do Atlas."
    : id
      ? resources[section]?.[1]
      : sections[section as keyof typeof sections]?.[2];

  return (
    <div className="wrap page editor editor-shell">
      <nav className="crumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        <span aria-hidden="true">/</span>
        {home ? (
          <span>Administração</span>
        ) : (
          <a href={id ? `/admin/${section}` : "/admin"}>
            {id ? resources[section]?.[1] : "Área editorial"}
          </a>
        )}
      </nav>
      {!home && <EditorAccount state={state} compact />}
      {mode !== "pistas" && (
        <PageHeader
          title={heading(state)}
          image={home ? "/art/sections/questions.webp" : undefined}
          description={description}
        >
          {section === "estudantes" && (
            <a className="button" href="#estudantes">
              Ver contas de estudantes
            </a>
          )}
        </PageHeader>
      )}
      {!home && <EditorTabs state={state} />}
      {home ? (
        <Dashboard state={state} />
      ) : section === "auditoria" ? (
        <Audit state={state} />
      ) : section === "estudantes" && state.students ? (
        <Students catalog={state.students} token={token} term={state.term} />
      ) : section === "transferir" ? (
        <Transfer token={token} />
      ) : section === "conta" ? (
        <Account token={token} />
      ) : mode === "pistas" ? (
        <Hints state={state} />
      ) : id && resources[section] ? (
        <RecordForm state={state} />
      ) : resources[section] ? (
        <Catalog state={state}>
          <Utilities state={state} />
        </Catalog>
      ) : (
        <a href="/admin">Voltar à área editorial</a>
      )}
    </div>
  );
}

function heading(state: EditorState) {
  if (state.mode === "pistas") {
    return `Questão ${String(state.item?.number ?? "")}`;
  }

  if (state.id) {
    return state.item ? "Editar registro" : "Criar registro";
  }

  if (state.section === "auditoria") {
    return "Auditoria";
  }

  if (state.section === "estudantes") {
    return "Contas e acesso";
  }

  if (state.section === "transferir") {
    return "Importação e exportação";
  }

  return (
    resources[state.section]?.[1] ??
    (state.section ? "Conta editorial" : "Administração do Atlas")
  );
}
