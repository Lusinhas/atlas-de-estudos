import { Pages, Search } from "~/features/editor/navigation";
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
  return (
    <div className="editor-detail">
      <div className="editor-catalog">
        <Search
          action="/admin/estudantes"
          term={term}
          label="Buscar por e-mail"
          placeholder="nome@exemplo.com"
          submit="Buscar contas"
        />
        <Accounts catalog={catalog} token={token} term={term} />
      </div>
      <aside className="editor-rail" aria-label="Acesso e cadastro">
        <Policies settings={catalog.settings} token={token} />
        <NewAccount token={token} />
      </aside>
    </div>
  );
}

function Accounts({ catalog, token, term }: Parameters<typeof Students>[0]) {
  const pages = Math.ceil(catalog.total / Math.max(catalog.pageSize, 1));
  const listing = (page: number) =>
    `?${new URLSearchParams({ pagina: String(page), busca: term || "" })}`;

  return (
    <section id="estudantes" className="board" aria-labelledby="access-directory">
      <header className="board-head">
        <h2 id="access-directory">Contas de estudantes</h2>
        <p>
          {catalog.total} {catalog.total === 1 ? "conta" : "contas"}
        </p>
      </header>
      {catalog.items.length ? (
        <ul className="access-accounts" aria-label="Contas cadastradas">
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
    </section>
  );
}
