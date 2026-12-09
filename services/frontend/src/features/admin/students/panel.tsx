import { Count } from "~/features/admin/history/list";
import { Pages, Search } from "~/features/editor/navigation";
import { ContentSection } from "~/features/identity/settings";
import { EmptyState } from "~/ui/page";
import { AccountRow, NewAccount } from "./accounts";
import type { Directory } from "./model";

interface StudentsProps {
  catalog: Directory;
  token: string;
  term?: string;
  verifying: boolean;
}

export function Students({ catalog, token, term, verifying }: StudentsProps) {
  const pages = Math.ceil(catalog.total / Math.max(catalog.pageSize, 1));
  const listing = (page: number) =>
    `?${new URLSearchParams({ pagina: String(page), busca: term || "" })}`;

  return (
    <>
      <ContentSection
        title="Contas cadastradas"
        aside={<Count total={catalog.total} unit={["conta", "contas"]} />}
      >
        <Search
          action="/admin/estudantes"
          term={term}
          label="Buscar por e-mail"
          placeholder="Buscar por e-mail"
        />
        {catalog.items.length ? (
          <Accounts catalog={catalog} token={token} verifying={verifying} />
        ) : (
          <div className="settings-rows">
            <EmptyState icon="account" title="Nenhuma conta encontrada">
              {term
                ? `Nada corresponde a “${term}”. Revise o e-mail ou limpe a busca.`
                : "Use Criar conta, logo abaixo, para cadastrar a primeira."}
            </EmptyState>
          </div>
        )}
        <Pages
          page={catalog.page}
          count={pages}
          label="Páginas de estudantes"
          link={listing}
        />
      </ContentSection>
      <NewAccount token={token} />
    </>
  );
}

function Accounts({ catalog, token, verifying }: Omit<StudentsProps, "term">) {
  return (
    <div className="editor-table">
      <table className="table editor-accounts" aria-label="Contas cadastradas">
        <thead>
          <tr>
            <th scope="col">E-mail</th>
            <th scope="col">Cargo</th>
            <th scope="col">Situação</th>
            <th scope="col">
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {catalog.items.map((student) => (
            <AccountRow
              key={student.id}
              student={student}
              token={token}
              verifying={verifying}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
