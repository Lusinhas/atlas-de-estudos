import type { EditorState } from "~/features/editor/session/model";
import { ButtonLink } from "~/ui/elements";

import { resources, verbs } from "./terms";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function Audit({ state }: { state: EditorState }) {
  const page = state.page ?? 1;
  const term = state.term ?? "";
  const path = "/admin/auditoria";
  const link = (page: number) =>
    `${path}?${new URLSearchParams({ busca: term, pagina: String(page) })}`;

  return (
    <section className="editor-records editor-list" aria-labelledby="audit-heading">
      <h2 id="audit-heading">Histórico de alterações</h2>
      <form method="get" className="editor-search editor-history-search" action={path}>
        <label>
          Procurar registro
          <input
            type="search"
            name="busca"
            placeholder="Ação, recurso ou identificador"
            defaultValue={term}
          />
        </label>
        <button type="submit" className="button primary">
          Pesquisar registros
        </button>
      </form>
      {state.items?.length ? (
        <ul className="editor-ledger editor-audit" aria-label="Alterações registradas">
          {state.items.map((item) => {
            const action = String(item.action);
            const resource = String(item.resourceType);
            const stamp = String(item.createdAt);
            const time = new Date(
              /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/u.test(stamp)
                ? `${stamp.replace(" ", "T")}Z`
                : stamp,
            );

            return (
              <li key={String(item.id)}>
                <strong>{verbs[action] ?? action}</strong>
                <span title={item.resourceId ? String(item.resourceId) : undefined}>
                  {resources[resource] ?? resource}
                </span>
                {Number.isFinite(time.getTime()) && (
                  <time dateTime={time.toISOString()}>{date.format(time)}</time>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>Nenhuma alteração encontrada.</p>
      )}
      <p className="editor-count" role="status">
        {state.total ?? 0} {state.total === 1 ? "registro" : "registros"}
      </p>
      <div className="actions">
        {page > 1 && <ButtonLink href={link(page - 1)}>Anterior</ButtonLink>}
        {page < (state.pageCount ?? 0) && (
          <ButtonLink href={link(page + 1)}>Próxima</ButtonLink>
        )}
      </div>
    </section>
  );
}
