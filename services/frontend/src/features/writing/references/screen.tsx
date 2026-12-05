import { useLoaderData } from "react-router";

import { pageCount } from "@/application/data";
import { SearchForm } from "@/application/data/controls";
import { Page, Pager, Section } from "@/ui";
import { EmptyShelf, WritingDesk } from "../desk";

import type { loader } from "./index";
import { Reference } from "./reference";

export default function References() {
  const { references, counts } = useLoaderData<typeof loader>();

  return (
    <Page
      catalog
      title="Repertórios de redação"
      description="Encontre obras e ideias e veja como relacioná-las ao seu argumento."
      art="section/references"
      back={["/redacoes", "Oficina de redação"]}
    >
      <WritingDesk active="repertoires" counts={counts} />
      <div className="referenceCollection">
        <Section title="Referências para argumentar">
          {counts.repertoires > 0 && (
            <div className="referenceSearch">
              <SearchForm
                placeholder="Autor, obra ou ideia"
                submit="Buscar repertório"
              />
            </div>
          )}
          {references.items.map((item) => (
            <Reference key={item.id} item={item} />
          ))}
          {!references.items.length && (
            <EmptyShelf
              published={counts.repertoires}
              remaining="Ainda não há repertórios publicados."
            />
          )}
          <Pager
            page={references.page}
            total={references.total}
            pageCount={pageCount(references)}
          />
        </Section>
      </div>
    </Page>
  );
}
