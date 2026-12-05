import { Link, useLoaderData, useSearchParams } from "react-router";
import { count, pageCount } from "@/application/data";
import { Empty } from "@/application/data/controls";
import { CatalogList, Page, Pager, Section } from "@/ui";
import { QuestionCard } from "./card";

import { QuestionFilters } from "./filters";
import type { loader } from "./index";
import { bankSelection, writingPath } from "./kinds";

export default function Questions() {
  const questions = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const { types, writingOnly } = bankSelection(params);

  return (
    <Page
      title="Banco de questões"
      description="Resolva questões de vestibular e acompanhe seu raciocínio."
    >
      <QuestionFilters facets={questions.facets} types={types} />
      <Section
        title={count(questions.total, "questão encontrada", "questões encontradas")}
      >
        <CatalogList label="Questões disponíveis">
          {questions.items.map((item) => (
            <QuestionCard key={item.id} item={item} />
          ))}
        </CatalogList>
        {writingOnly && !questions.items.length && (
          <p className="catalogNotice" role="status">
            Consulte as{" "}
            <Link to={writingPath(params)}>propostas de redação na oficina</Link>.
          </p>
        )}
        {!writingOnly && !questions.items.length && (
          <Empty text="Nenhuma questão corresponde a esses filtros." />
        )}
        <Pager
          page={questions.page}
          pageCount={pageCount(questions)}
          total={questions.total}
        />
      </Section>
    </Page>
  );
}
