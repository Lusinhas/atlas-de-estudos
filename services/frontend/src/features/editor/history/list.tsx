import { Pages, Search } from "~/features/editor/navigation";
import type { EditorState, Row } from "~/features/editor/session/state";

import { resources, tones, verbs } from "./terms";

const path = "/admin/auditoria";
const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function Audit({ state }: { state: EditorState }) {
  const term = state.term ?? "";
  const total = state.total ?? 0;
  const items = state.items ?? [];
  const link = (page: number) =>
    `${path}?${new URLSearchParams({ busca: term, pagina: String(page) })}`;

  return (
    <>
      <Search
        action={path}
        term={term}
        label="Procurar registro"
        placeholder="Ação, recurso ou identificador"
        submit="Pesquisar registros"
      />
      <section className="editor-records" aria-labelledby="audit-heading">
        <header className="section-head">
          <h2 id="audit-heading">Histórico de alterações</h2>
          <p className="editor-count" role="status">
            {total} {total === 1 ? "registro" : "registros"}
          </p>
        </header>
        {items.length ? (
          <div className="editor-audit">
            <table className="table" aria-label="Alterações registradas">
              <thead>
                <tr>
                  <th scope="col">Ação</th>
                  <th scope="col">Recurso</th>
                  <th scope="col" className="numeric">
                    Data e hora
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <Change key={String(item.id)} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty editor-empty">
            <p>
              <strong>Nenhuma alteração encontrada.</strong>
            </p>
          </div>
        )}
        <Pages
          page={state.page ?? 1}
          count={state.pageCount ?? 0}
          label="Páginas do histórico"
          link={link}
        />
      </section>
    </>
  );
}

function Change({ item }: { item: Row }) {
  const action = String(item.action);
  const resource = String(item.resourceType);
  const time = moment(String(item.createdAt));

  return (
    <tr>
      <td>
        <span className={`tag ${tones[action] ?? ""}`}>{verbs[action] ?? action}</span>
      </td>
      <td>
        <span className="editor-audit-resource">{resources[resource] ?? resource}</span>
        {item.resourceId ? (
          <code title={String(item.resourceId)}>{String(item.resourceId)}</code>
        ) : null}
      </td>
      <td className="numeric">
        {Number.isFinite(time.getTime()) && (
          <time dateTime={time.toISOString()}>{date.format(time)}</time>
        )}
      </td>
    </tr>
  );
}

function moment(stamp: string) {
  const plain = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?$/u.test(stamp);

  return new Date(plain ? `${stamp.replace(" ", "T")}Z` : stamp);
}
