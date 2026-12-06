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
  const listing = (page: number) =>
    `?${new URLSearchParams({ pagina: String(page), busca: term || "" })}`;

  return (
    <div className="editor-access">
      <div className="access-settings">
        <Policies settings={catalog.settings} token={token} />
        <NewAccount token={token} />
      </div>
      <section id="estudantes" className="panel editor-list access-directory">
        <h2>
          <Icon name="account" size={24} />
          Contas de estudantes
        </h2>
        <form method="get" className="editor-form access-search">
          <label>
            Buscar por e-mail
            <input
              type="search"
              name="busca"
              defaultValue={term}
              placeholder="nome@exemplo.com"
            />
          </label>
          <button className="button" type="submit">
            Buscar contas
          </button>
        </form>
        {catalog.items.length ? (
          <ul>
            {catalog.items.map((student) => (
              <ManagedAccount key={student.id} student={student} token={token} />
            ))}
          </ul>
        ) : (
          <p>Nenhuma conta encontrada.</p>
        )}
        {(catalog.page > 1 || catalog.page * catalog.pageSize < catalog.total) && (
          <nav className="actions" aria-label="Páginas de estudantes">
            {catalog.page > 1 && <a href={listing(catalog.page - 1)}>Anterior</a>}
            {catalog.page * catalog.pageSize < catalog.total && (
              <a href={listing(catalog.page + 1)}>Próxima</a>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
