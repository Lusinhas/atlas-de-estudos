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
    <>
      <Policies settings={catalog.settings} token={token} />
      <NewAccount token={token} />
      <section className="panel editor-list">
        <h2>Contas de estudantes</h2>
        <form method="get" className="editor-form">
          <label>
            Buscar por e-mail
            <input type="search" name="busca" defaultValue={term} />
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
        <nav className="actions" aria-label="Páginas de estudantes">
          {catalog.page > 1 && <a href={listing(catalog.page - 1)}>Anterior</a>}
          {catalog.page * catalog.pageSize < catalog.total && (
            <a href={listing(catalog.page + 1)}>Próxima</a>
          )}
        </nav>
      </section>
    </>
  );
}
