import type { Label, Listing } from "~/features/practice/transport";
import { activityPath, activityTitle } from "~/features/writing/activity";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import { Banner, Field, Frame, Pages, Row, SectionTitle, Select } from "~/ui/practice";
import { writingRow } from "./rows";
import { sections, Tabs } from "./sections";

type Item = Essay | Model | Reference;
interface Props {
  url: URL;
  listing: Listing<Item>;
  boards?: { items: Label[] };
  library: { counts: Counts };
}

export function Workshop({ url, listing, boards, library }: Props) {
  const tab = sections.find((s) => s.path === url.pathname) ?? sections[0];
  const first = tab === sections[0];
  const published = library.counts[tab.count];
  const term = url.searchParams.get("busca")?.trim() ?? "";
  const hasActivity =
    first &&
    !!term &&
    listing.page === 1 &&
    !url.searchParams.get("instituicoes") &&
    !url.searchParams.get("anos") &&
    normalized(`${activityTitle} Unicamp 2023`).includes(normalized(term));

  return (
    <Frame
      back={first ? undefined : "/redacoes"}
      label={first ? "Redações" : "Oficina de redação"}
    >
      <Banner {...tab} />
      <div className="pr-collection pr-workshop">
        <div className="pr-collection-tools">
          <Tabs tab={tab} counts={library.counts} />
          {(published > 0 || first) && (
            <form
              className="pr-form pr-fields"
              action={tab.path}
              data-catalog-filter
              data-filters
            >
              <Field
                name="busca"
                label="Pesquisar"
                initial={term}
                placeholder={tab.search}
              />
              {first && (
                <>
                  <Select
                    name="instituicoes"
                    label="Instituição"
                    initial={url.searchParams.get("instituicoes")}
                    options={(boards?.items ?? []).map((b) => ({
                      label: b.shortName ?? "",
                      value: b.slug ?? "",
                    }))}
                  />
                  <Field
                    name="anos"
                    label="Ano"
                    initial={url.searchParams.get("anos")}
                    placeholder="Todos os anos"
                  />
                </>
              )}
              <div className="pr-actions">
                <button type="submit" className="pr-button primary">
                  {tab.action}
                </button>
                <a
                  href={tab.path}
                  className="pr-button"
                  data-clear={clearState(
                    url.searchParams,
                    first ? ["busca", "instituicoes", "anos"] : ["busca"],
                  )}
                >
                  Limpar filtros
                </a>
              </div>
            </form>
          )}
        </div>
        <div className="pr-library-results" data-catalog-results tabIndex={-1}>
          <SectionTitle>{tab.heading}</SectionTitle>
          <ul
            className="pr-list"
            aria-label={first ? "Propostas de redação" : tab.title}
          >
            {hasActivity && (
              <Row
                href={activityPath}
                items={["Atividade adaptada pelo Atlas"]}
                title={activityTitle}
                action="Abrir atividade"
              />
            )}
            {listing.items.map(writingRow)}
          </ul>
          {!listing.items.length && !hasActivity && (
            <p className="pr-shelf-notice" role="status">
              <AtlasIcon name={published ? "search" : "lesson"} size={19} />
              {published
                ? "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros."
                : tab.empty}
            </p>
          )}
          <Pages url={url} {...listing} />
        </div>
      </div>
    </Frame>
  );
}

function normalized(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
