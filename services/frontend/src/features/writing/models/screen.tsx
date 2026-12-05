import { useLoaderData } from "react-router";

import { pageCount, route } from "@/application/data";
import { SearchForm } from "@/application/data/controls";
import { CatalogCard, CatalogList, Page, Pager, Section } from "@/ui";
import { EmptyShelf, WritingDesk } from "../desk";

import type { loader } from "./index";

export default function Models() {
  const { models, counts } = useLoaderData<typeof loader>();

  return (
    <Page
      catalog
      title="Modelos de redação"
      description="Leia redações de diferentes bancas e acompanhe os comentários sobre o texto."
      art="section/models"
      back={["/redacoes", "Oficina de redação"]}
    >
      <WritingDesk active="models" counts={counts} />
      <Section title="Textos comentados">
        {counts.models > 0 && (
          <SearchForm placeholder="Autor, título ou tema" submit="Buscar modelos" />
        )}
        {models.items.length ? (
          <CatalogList label="Modelos de redação">
            {models.items.map((item) => (
              <CatalogCard
                key={item.id}
                title={item.title}
                to={route("redacoes", "modelos", item.urlSlug || item.slug)}
                description={
                  item.theme && item.theme !== item.title ? item.theme : undefined
                }
                metadata={[
                  item.board,
                  item.year,
                  item.genre,
                  item.author && `Por ${item.author}`,
                ]}
                action="Ler modelo"
              />
            ))}
          </CatalogList>
        ) : (
          <EmptyShelf
            published={counts.models}
            remaining="Ainda não há modelos comentados publicados."
          />
        )}
        <Pager page={models.page} total={models.total} pageCount={pageCount(models)} />
      </Section>
    </Page>
  );
}
