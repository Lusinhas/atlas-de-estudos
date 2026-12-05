import { useSearchParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import { type Collection, entries, useResource, withSearch } from "../data";
import { Filters, Results, Status } from "../ui";

const groups = [
  { key: "lessons", type: "lesson", title: "Aulas" },
  { key: "questions", type: "question", title: "Questões" },
  { key: "essays", type: "essay", title: "Propostas de redação" },
  { key: "strategies", type: "strategy", title: "Estratégias de prova" },
] satisfies { key: string; title: string; type: Collection }[];

export function Search() {
  const [params] = useSearchParams();
  const query = params.get("busca")?.trim() ?? "";
  const source = useResource(query ? withSearch("/busca", params) : "");
  const results = groups.map((group) => ({
    ...group,
    items: entries(source.data?.[group.key]),
  }));

  return (
    <Page
      title="Busca no acervo"
      description={
        "Procure aulas, questões, propostas de redação " + "e estratégias de prova."
      }
    >
      <Filters
        submit="Buscar no Atlas"
        primary={[
          {
            name: "busca",
            label: "Tema ou palavra",
            placeholder: "O que você quer encontrar?",
          },
        ]}
      />
      <Status
        source={source}
        empty={
          source.data && results.every((group) => !group.items.length)
            ? "Nenhum resultado encontrado para esta busca."
            : undefined
        }
      />
      {results
        .filter((group) => group.items.length)
        .map(({ key, title, type, items }) => (
          <Section key={key} title={title}>
            <Results type={type} items={items} />
          </Section>
        ))}
    </Page>
  );
}
