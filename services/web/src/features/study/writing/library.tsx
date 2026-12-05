import { Link, useSearchParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { entries, integer, object, useResource, withSearch } from "../data";
import { Filters, Pagination, Results, Status } from "../ui";

export type Shelf = "essay" | "model" | "reference";

const shelves = {
  essay: {
    label: "Propostas",
    href: "/redacoes",
    api: "/redacoes",
    count: "prompts",
    title: "Oficina de redação",
    section: "Propostas para escrever",
    description:
      "Escolha uma proposta, leia um texto comentado " +
      "ou pesquise argumentos para a sua redação.",
    empty: "Ainda não há propostas de redação publicadas.",
  },
  model: {
    label: "Modelos",
    href: "/redacoes/modelos",
    api: "/modelos",
    count: "models",
    title: "Modelos de redação",
    section: "Textos comentados",
    description:
      "Leia redações de diferentes bancas e acompanhe os comentários sobre o texto.",
    empty: "Ainda não há modelos de redação publicados.",
  },
  reference: {
    label: "Repertórios",
    href: "/redacoes/repertorios",
    api: "/repertorios",
    count: "repertoires",
    title: "Repertórios de redação",
    section: "Referências para argumentar",
    description: "Encontre obras e ideias e veja como relacioná-las ao seu argumento.",
    empty: "Ainda não há repertórios de redação publicados.",
  },
};

export function Writing({ shelf = "essay" }: { shelf?: Shelf }) {
  const [params] = useSearchParams();
  const current = shelves[shelf];
  const resource = useResource(withSearch(current.api, params));
  const library = useResource("/biblioteca-redacoes");
  const data = resource.data ?? {};
  const items = entries(data.items);
  const counts = object(library.data?.counts);

  return (
    <Page title={current.title} description={current.description}>
      <nav className="study-shelves" aria-label="Oficina de redação">
        {Object.entries(shelves).map(([key, value]) => {
          const count = integer(counts[value.count]);

          return (
            <Link
              className="study-shelf"
              key={key}
              to={value.href}
              aria-current={key === shelf ? "page" : undefined}
            >
              {value.label}
              <span>
                {count
                  ? `${count} ${count === 1 ? "publicação" : "publicações"}`
                  : "Acervo em preparação"}
              </span>
            </Link>
          );
        })}
      </nav>
      <Section title={current.section}>
        {items.length || params.has("busca") ? (
          <Filters
            submit="Pesquisar no acervo"
            primary={[
              {
                name: "busca",
                label: "Pesquisar",
                placeholder: "Tema, texto ou referência",
              },
            ]}
          />
        ) : null}
        <Status
          source={resource}
          empty={resource.data && !items.length ? current.empty : undefined}
        />
        <Results items={items} type={shelf} />
        {resource.data ? <Pagination data={resource.data} /> : null}
      </Section>
    </Page>
  );
}
