import type { ReactNode } from "react";
import { Count } from "~/features/admin/history/list";
import { Pages, Search, type Section, sections } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { EmptyState } from "~/ui/page";
import { Records } from "./table";

const plural: Record<string, string> = {
  instituicoes: "Instituições cadastradas",
  arquivos: "Arquivos do acervo",
};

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
  const items = state.items ?? [];
  const link = (page: number) =>
    `${path}?${new URLSearchParams({ busca: term, pagina: String(page) })}`;

  return (
    <div className="editor-catalog">
      {children}
      <ContentSection
        title={plural[state.section] ?? "Registros do acervo"}
        aside={<Count total={state.total ?? 0} />}
      >
        {!institution && (
          <Search
            action={path}
            term={term}
            label="Procurar registro"
            placeholder="Pesquisar por título ou identificador"
          />
        )}
        {items.length ? (
          <Records
            section={state.section}
            items={items}
            label={institution ? "Instituições" : "Registros editoriais"}
          />
        ) : (
          <Nothing section={state.section} term={term} />
        )}
        <Pages
          page={state.page ?? 1}
          count={state.pageCount ?? 0}
          label="Páginas de registros"
          link={link}
        />
      </ContentSection>
    </div>
  );
}

function Nothing({ section, term }: { section: string; term: string }) {
  const icon = sections[section as Section]?.[1] ?? "list";
  const title =
    section === "instituicoes" && !term
      ? "Nenhuma instituição cadastrada"
      : "Nenhum registro encontrado";

  return (
    <div className="settings-rows">
      <EmptyState icon={icon} title={title}>
        {term
          ? `Nada corresponde a “${term}”. Revise o termo ou limpe a busca.`
          : "Cadastre o primeiro registro para começar esta coleção."}
      </EmptyState>
    </div>
  );
}
