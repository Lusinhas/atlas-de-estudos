import { useLoaderData, useSearchParams } from "react-router";

import { bookletLabel, count, examPath, pageCount } from "@/application/data";
import { Empty, SearchForm } from "@/application/data/controls";
import { Button, CatalogCard, CatalogList, Page, Pager, Section } from "@/ui";

import { Boards } from "./boards";
import type { loader } from "./index";

export default function Exams() {
  const { exams, institutions } = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const institution = params.get("instituicoes");

  return (
    <Page
      title="Arquivo de provas"
      description="Consulte cadernos e gabaritos de cada edição do vestibular."
    >
      <Boards items={institutions} />
      <div className="actions">
        <Button to="/simulados" variant="light">
          Explorar simulados
        </Button>
      </div>
      <SearchForm placeholder="Título, edição ou caderno" submit="Procurar provas">
        <label className="field">
          Ano
          <input
            name="anos"
            inputMode="numeric"
            pattern="[0-9]{4}"
            placeholder="Todos os anos"
            defaultValue={params.get("anos") ?? ""}
          />
        </label>
        {institution && <input type="hidden" name="instituicoes" value={institution} />}
      </SearchForm>
      <Section title={count(exams.total, "caderno", "cadernos")}>
        <CatalogList label="Cadernos de prova">
          {exams.items.map((exam) => (
            <CatalogCard
              key={exam.id}
              title={bookletLabel(exam.booklet) || exam.title}
              to={examPath(exam)}
              metadata={[exam.institution.shortName, exam.year, exam.phase]}
              action="Abrir caderno"
              description={count(exam.questionCount, "questão", "questões")}
            />
          ))}
        </CatalogList>
        {!exams.items.length && (
          <Empty text="Nenhum caderno encontrado para essa seleção." />
        )}
        <Pager page={exams.page} pageCount={pageCount(exams)} total={exams.total} />
      </Section>
    </Page>
  );
}
