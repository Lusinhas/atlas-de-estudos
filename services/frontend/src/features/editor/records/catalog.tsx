import type { ReactNode } from "react";
import { Pages, Search } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session";
import { Rows } from "./rows";

export function Catalog({
  state,
  children,
}: {
  state: EditorState;
  children?: ReactNode;
}) {
  const path = `/admin/${state.section}`;
  const term = state.term ?? "";
  const institution = state.section === "instituicoes";
  const total = state.total ?? 0;
  const items = state.items ?? [];
  const link = (page: number) =>
    `${path}?${new URLSearchParams({ busca: term, pagina: String(page) })}`;

  return (
    <div className="editor-catalog">
      {!institution && (
        <Search
          action={path}
          term={term}
          label="Procurar registro"
          placeholder="Pesquisar por título ou identificador"
          submit="Pesquisar registros"
        />
      )}
      <section
        className="board editor-records"
        aria-labelledby="editor-records-heading"
      >
        <header className="board-head">
          <h2 id="editor-records-heading">
            {institution ? "Instituições cadastradas" : "Registros do acervo"}
          </h2>
          <p className="editor-count" role="status">
            {total} {total === 1 ? "registro" : "registros"}
          </p>
        </header>
        {children}
        {items.length ? (
          <Rows
            section={state.section}
            items={items}
            label={institution ? "Instituições" : "Registros editoriais"}
          />
        ) : (
          <Nothing institution={institution} term={term} path={path} />
        )}
        <Pages
          page={state.page ?? 1}
          count={state.pageCount ?? 0}
          label="Páginas de registros"
          link={link}
        />
      </section>
    </div>
  );
}

function Nothing({
  institution,
  term,
  path,
}: {
  institution: boolean;
  term: string;
  path: string;
}) {
  return (
    <div className="empty editor-empty">
      <p>
        <strong>
          {institution
            ? "Nenhuma instituição cadastrada."
            : "Nenhum registro encontrado."}
        </strong>
      </p>
      <p>
        {term
          ? `Nada corresponde a “${term}”. Revise o termo ou limpe a busca.`
          : "Cadastre o primeiro registro para começar esta coleção."}
      </p>
      {term && (
        <a className="button small" href={path}>
          Limpar busca
        </a>
      )}
    </div>
  );
}
