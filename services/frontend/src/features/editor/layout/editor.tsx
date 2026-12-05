import type { PageProps } from "~/application/routing";
import { Catalog, Hints, RecordForm } from "~/features/editor/records";
import { Account, type EditorState, Login, resources } from "~/features/editor/session";
import { Students } from "~/features/editor/students";
import { Transfer } from "~/features/editor/transfer";
import { PageHeader } from "~/ui/elements";
import { Dashboard, descriptions } from "./dashboard";
import { Utilities } from "./utilities";

export function Editor({ data }: PageProps) {
  const state = data as EditorState;
  const { section, token, mode, id } = state;
  const home = !section || !token;
  const title = !token ? "Acesso da equipe" : heading(state);
  const description = !token
    ? "Entre para revisar e publicar o material da plataforma."
    : home
      ? "Acompanhe as coleções e cuide do acervo do Atlas."
      : mode === "pistas"
        ? "Ofereça até duas pistas, da mais geral à mais direta."
        : id
          ? resources[section]?.[1]
          : descriptions[section];

  return (
    <div className={`wrap page editor ${!token ? "editor-login" : ""}`}>
      <nav className="crumb" aria-label="Caminho da página">
        <a href="/">Início</a> /
        {home ? (
          <span>Administração</span>
        ) : (
          <a href={id ? `/admin/${section}` : "/admin"}>
            {id ? resources[section]?.[1] : "Área editorial"}
          </a>
        )}
      </nav>
      <PageHeader
        title={title}
        image={home ? "/art/sections/questions.webp" : undefined}
        description={description}
      >
        {token && section === "estudantes" && (
          <a className="button" href="#estudantes">
            Ver contas de estudantes
          </a>
        )}
      </PageHeader>
      {!token ? (
        <Login />
      ) : home ? (
        <Dashboard state={state} />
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
        <>
          <Utilities state={state} />
          <Catalog state={state} />
        </>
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

  if (state.section === "estudantes") {
    return "Contas e acesso";
  }

  if (state.section === "transferir") {
    return "Importação e exportação";
  }

  return (
    resources[state.section]?.[1] ??
    (state.section ? "Conta editorial" : "Área editorial")
  );
}
