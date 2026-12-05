import { useSearchParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { entries, integer, object, useResource, withSearch } from "../data";
import { areas, Filters, options, Pagination, Results, Status } from "../ui";
import { AreaLinks } from "./areas";

export function Lessons({ strategy = false }: { strategy?: boolean }) {
  const [params] = useSearchParams();
  const endpoint = strategy ? "/estrategias" : "/aulas";
  const source = useResource(withSearch(endpoint, params));
  const data = source.data ?? {};
  const items = entries(data.items);
  const facets = object(data.facets);
  const area = params.get("area");
  const courses = entries(facets.courses).filter(
    (course) => !area || course.area === area,
  );
  const selected =
    strategy || ["busca", "curso", "tipos"].some((key) => params.has(key));
  const title = strategy ? "Estratégias de prova" : "Biblioteca de aulas";

  return (
    <Page
      title={title}
      description={
        strategy
          ? "Pratique a leitura dos enunciados e a escolha de métodos de resolução."
          : "Explore as áreas de conhecimento e escolha sua próxima leitura."
      }
    >
      {!strategy ? <AreaLinks selected={params.get("area")} /> : null}
      <Section title={strategy ? "Encontre uma estratégia" : "Encontre uma aula"}>
        <Filters
          submit={strategy ? "Buscar estratégias" : "Buscar aulas"}
          primary={[
            {
              name: "busca",
              label: "Pesquisar",
              placeholder: "Tema ou título da aula",
            },
            { name: "curso", label: "Disciplina", options: options(facets.courses) },
            { name: "tipos", label: "Formato", options: options(facets.kinds) },
            { name: "area", label: "Área", options: areas },
          ]}
        />
      </Section>
      <Section
        title={
          selected
            ? `${integer(data.total)} ${strategy ? "estratégias" : "aulas"}`
            : "Cursos por disciplina"
        }
      >
        <Status
          source={source}
          empty={
            source.data && !(selected ? items : courses).length
              ? selected
                ? "Nenhuma leitura corresponde a esses filtros."
                : "Nenhum curso encontrado nesta seleção."
              : undefined
          }
        />
        {selected ? (
          <>
            <Results items={items} type={strategy ? "strategy" : "lesson"} />
            {source.data ? <Pagination data={source.data} /> : null}
          </>
        ) : (
          <Results items={courses} type="course" />
        )}
      </Section>
    </Page>
  );
}
