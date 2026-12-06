import type { Label, Listing } from "~/features/practice/transport";
import { activityPath, activityTitle } from "~/features/writing/activity";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { clearState } from "~/ui/catalog/query";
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
      <Tabs tab={tab} counts={library.counts} />
      <SectionTitle>{tab.heading}</SectionTitle>
      <form
        className="pr-form pr-fields"
        action={tab.path}
        data-catalog-filter
        data-filters
      >
        <Field name="busca" label="Pesquisar" initial={term} placeholder={tab.search} />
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
      </form>
      <div data-catalog-results tabIndex={-1}>
        <ul className="pr-list" aria-label={first ? "Propostas de redação" : tab.title}>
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
        {!listing.total && !hasActivity && <p>Nenhum resultado encontrado.</p>}
        <Pages url={url} {...listing} />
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
