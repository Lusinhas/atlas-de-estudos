import { Pages, Search } from "~/features/editor/navigation";
import { Icon } from "~/ui/elements";
import { ManagedAccount, NewAccount } from "./accounts";
import type { Directory } from "./model";
import { Policies } from "./settings";

export function Students({
  catalog,
  token,
  term,
}: {
  catalog: Directory;
  token: string;
  term?: string;
}) {
  const pages = Math.ceil(catalog.total / Math.max(catalog.pageSize, 1));
  const listing = (page: number) =>
    `?${new URLSearchParams({ pagina: String(page), busca: term || "" })}`;

  return (
    <>
      <div className="editor-access">
        <Policies settings={catalog.settings} token={token} />
        <NewAccount token={token} />
      </div>
      <section
        id="estudantes"
        className="window access-directory"
        aria-labelledby="access-directory"
      >
        <h2 className="window-title" id="access-directory">
          <Icon name="account" size={16} />
          Contas de estudantes
          <span className="tag">{catalog.total}</span>
        </h2>
        <div className="window-body">
          <Search
            action="/admin/estudantes"
            term={term}
            label="Buscar por e-mail"
            placeholder="nome@exemplo.com"
            submit="Buscar contas"
          />
          {catalog.items.length ? (
            <ul className="list access-accounts" aria-label="Contas cadastradas">
              {catalog.items.map((student) => (
                <ManagedAccount key={student.id} student={student} token={token} />
              ))}
            </ul>
          ) : (
            <div className="empty editor-empty">
              <p>
                <strong>Nenhuma conta encontrada.</strong>
              </p>
            </div>
          )}
          <Pages
            page={catalog.page}
            count={pages}
            label="Páginas de estudantes"
            link={listing}
          />
        </div>
      </section>
    </>
  );
}
