import { useSearchParams } from "react-router";
import { Button, Page, Section } from "../../../../ui/styles";
import { entries, integer, useResource, withSearch } from "../../data";
import { Filters, Pagination, Results, Status } from "../../ui";
import { Boards } from "./boards";

export function Exams() {
  const [params] = useSearchParams();
  const source = useResource(withSearch("/provas", params));
  const institutions = useResource("/instituicoes");
  const data = source.data ?? {};
  const items = entries(data.items);

  return (
    <Page
      title="Arquivo de provas"
      description="Consulte cadernos e gabaritos de cada edição do vestibular."
    >
      <div className="study-callout">
        <div>
          <h2>Simulados por banca</h2>
          <p>Pratique com questões da instituição que você escolheu.</p>
        </div>
        <Button href="/simulados" variant="secondary">
          Explorar simulados
        </Button>
      </div>
      <Section title="Escolha uma instituição">
        <Status source={institutions} />
        <Boards items={entries(institutions.data?.items)} params={params} />
      </Section>
      <Filters
        submit="Procurar provas"
        primary={[
          {
            name: "busca",
            label: "Pesquisar",
            placeholder: "Instituição, tema ou edição",
          },
          { name: "anos", label: "Ano", placeholder: "Ano da prova" },
        ]}
      >
        {params.has("instituicoes") ? (
          <input
            type="hidden"
            name="instituicoes"
            value={params.get("instituicoes") ?? ""}
          />
        ) : null}
      </Filters>
      <Section title={`${integer(data.total)} cadernos`}>
        <Status
          source={source}
          empty={
            source.data && !items.length
              ? "Nenhuma prova corresponde a esses filtros."
              : undefined
          }
        />
        <Results type="exam" items={items} />
        {source.data ? <Pagination data={source.data} /> : null}
      </Section>
    </Page>
  );
}
