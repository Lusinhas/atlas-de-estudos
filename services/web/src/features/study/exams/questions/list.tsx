import { useSearchParams } from "react-router";
import { Page, Section } from "../../../../ui/styles";
import { entries, integer, object, useResource, withSearch } from "../../data";
import { areas, Filters, options, Pagination, Results, Status } from "../../ui";

export function Questions() {
  const [params] = useSearchParams();
  const source = useResource(withSearch("/questoes", params));
  const data = source.data ?? {};
  const facets = object(data.facets);
  const items = entries(data.items);
  const primary = [
    {
      name: "busca",
      label: "Pesquisar",
      placeholder: "Assunto, palavra do enunciado ou banca",
    },
    {
      name: "instituicoes",
      label: "Instituição",
      options: options(facets.institutions),
    },
    { name: "anos", label: "Ano", options: options(facets.years) },
  ];
  const secondary = [
    { name: "areas", label: "Área", options: areas },
    { name: "assuntos", label: "Assunto", options: options(facets.subjects) },
    { name: "tipos", label: "Tipo", options: options(facets.kinds) },
    { name: "fases", label: "Fase", options: options(facets.phases) },
    {
      name: "dificuldades",
      label: "Dificuldade",
      options: options(facets.difficulties),
    },
    {
      name: "ordem",
      label: "Ordenação",
      options: [
        { value: "recentes", label: "Mais recentes" },
        { value: "antigas", label: "Mais antigas" },
        { value: "dificuldade", label: "Dificuldade" },
      ],
    },
    {
      name: "comResolucao",
      label: "Resolução",
      options: [{ value: "1", label: "Com resolução" }],
    },
  ];

  return (
    <Page
      title="Banco de questões"
      description="Resolva questões de vestibular e acompanhe seu raciocínio."
    >
      <Filters submit="Buscar questões" primary={primary} secondary={secondary} />
      <Section title={`${integer(data.total)} questões encontradas`}>
        <Status
          source={source}
          empty={
            source.data && !items.length
              ? "Nenhuma questão corresponde a esses filtros."
              : undefined
          }
        />
        <Results type="question" items={items} />
        {source.data ? <Pagination data={source.data} /> : null}
      </Section>
    </Page>
  );
}
