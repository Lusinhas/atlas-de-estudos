import { useLoaderData, useSearchParams } from "react-router";

import { pageCount, route } from "@/application/data";
import { CatalogCard, CatalogList, Page, Pager, Section } from "@/ui";
import { ActivityRow, activityResult } from "../activity/catalog";
import { EmptyShelf, WritingDesk } from "../desk";

import { PromptFilters } from "./filters";
import type { loader } from "./index";

export default function Prompts() {
  const { prompts, institutions, counts } = useLoaderData<typeof loader>();

  const [query] = useSearchParams();
  const visibleActivity = activityResult(query);

  return (
    <Page
      catalog
      title="Oficina de redação"
      description="Escolha uma proposta, leia um texto comentado ou pesquise argumentos para a sua redação."
    >
      <WritingDesk active="prompts" counts={counts} />
      <Section title="Propostas para escrever">
        {counts.prompts > 0 && <PromptFilters institutions={institutions} />}
        {prompts.items.length || visibleActivity ? (
          <CatalogList
            label={visibleActivity ? "Resultados da busca" : "Propostas de redação"}
          >
            {visibleActivity && <ActivityRow />}
            {prompts.items.map((item) => (
              <CatalogCard
                key={item.id}
                to={route("redacoes", item.id)}
                title={item.title}
                metadata={[item.institution?.shortName, item.year]}
                action="Abrir proposta"
              />
            ))}
          </CatalogList>
        ) : (
          <EmptyShelf
            published={counts.prompts}
            remaining="Ainda não há propostas de redação publicadas."
          />
        )}
        <Pager
          page={prompts.page}
          total={prompts.total}
          pageCount={pageCount(prompts)}
        />
      </Section>
    </Page>
  );
}
