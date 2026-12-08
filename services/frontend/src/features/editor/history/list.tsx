import { Pages, Search } from "~/features/editor/navigation";
import type { EditorState } from "~/features/editor/session/state";
import { ContentSection } from "~/features/identity/settings";
import { EmptyState } from "~/ui/page";
import { Changes } from "./table";

const path = "/admin/auditoria";

export function Audit({ state }: { state: EditorState }) {
  const term = state.term ?? "";
  const total = state.total ?? 0;
  const items = state.items ?? [];
  const link = (page: number) =>
    `${path}?${new URLSearchParams({ busca: term, pagina: String(page) })}`;

  return (
    <ContentSection
      title="Histórico de alterações"
      description="Cada criação, atualização, exclusão, importação e entrada da equipe."
      aside={<Count total={total} />}
    >
      <Search
        action={path}
        term={term}
        label="Procurar registro"
        placeholder="Ação, recurso ou identificador"
      />
      {items.length ? (
        <Changes items={items} label="Alterações registradas" />
      ) : (
        <div className="settings-rows">
          <EmptyState icon="history" title="Nenhuma alteração encontrada">
            {term
              ? "Revise o termo ou limpe a busca para ver todo o histórico."
              : "As criações, edições e entradas da equipe aparecem aqui."}
          </EmptyState>
        </div>
      )}
      <Pages
        page={state.page ?? 1}
        count={state.pageCount ?? 0}
        label="Páginas do histórico"
        link={link}
      />
    </ContentSection>
  );
}

export function Count({
  total,
  unit = ["registro", "registros"],
}: {
  total: number;
  unit?: [string, string];
}) {
  return (
    <p className="editor-count" role="status">
      {total} {total === 1 ? unit[0] : unit[1]}
    </p>
  );
}
