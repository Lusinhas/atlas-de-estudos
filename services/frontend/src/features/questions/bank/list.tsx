import { Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { listLink, rowAnchor } from "~/features/questions/sheet";
import { Icon } from "~/ui/elements";
import {
  appliedFilters,
  Chips,
  caption,
  Frame,
  formatCount,
  Head,
  Pages,
  padded,
  SectionTitle,
} from "~/ui/practice";
import { appliedFacets } from "./facets";
import { Filters } from "./filters";
import { questionSelection } from "./selection";

export function Bank({ url, listing }: { url: URL; listing: Listing<Question> }) {
  const { filters, workshop } = questionSelection(url);
  const facets = listing.facets ?? {};

  return (
    <Frame>
      <Head
        title="Banco de questões"
        description="Resolva questões de vestibular e acompanhe seu raciocínio."
        meta={summary(facets)}
        actions={
          <a className="button" href="/simulados">
            <Icon name="clock" size={16} />
            Montar simulado
          </a>
        }
        art="questions.webp"
      />
      <Filters url={filters} facets={facets} />
      <div className="pr-panel" data-catalog-results tabIndex={-1}>
        <SectionTitle detail={range(listing)}>{heading(listing.total)}</SectionTitle>
        <Chips items={appliedFilters(filters, appliedFacets(facets))} />
        <ul className="pr-list" aria-label="Questões disponíveis">
          {listing.items.map((q) => (
            <Item key={q.id} q={q} scope={url.search.slice(1)} page={listing.page} />
          ))}
        </ul>
        {!listing.items.length && <Empty workshop={workshop} />}
        <Pages url={url} {...listing} />
      </div>
    </Frame>
  );
}

function summary(facets: NonNullable<Listing<Question>["facets"]>) {
  const boards = facets.institutions?.length ?? 0;
  const years = (facets.years ?? []).map((item) => Number(item.year)).sort();
  const span = years.length > 1 ? `${years[0]} a ${years.at(-1)}` : years[0];

  return [
    boards && `${formatCount(boards)} ${boards === 1 ? "banca" : "bancas"}`,
    span && `Provas de ${span}`,
  ];
}

function heading(total: number) {
  return total === 1
    ? "1 questão encontrada"
    : `${formatCount(total)} questões encontradas`;
}

function Item({ q, scope, page }: { q: Question; scope: string; page: number }) {
  return (
    <Row
      href={listLink(q.id, scope, page)}
      item={`/questoes/${q.id}`}
      anchor={rowAnchor(q.id)}
      marker={padded(q.code ?? q.number)}
      title={q.statementPreview || q.title || q.topic?.name || `Questão ${q.number}`}
      action="Resolver"
      facts={[
        [q.exam.institution.shortName, q.exam.year].join(" "),
        `Questão ${q.code ?? q.number}`,
        q.subject?.name,
        caption(q.kind),
        q.hasSolution && "Com resolução",
      ]}
    />
  );
}

function Empty({ workshop }: { workshop?: string }) {
  return (
    <p className="pr-catalog-notice" role="status">
      <Icon name="search" size={32} />
      {workshop ? (
        <span>
          Consulte as <a href={workshop}>propostas de redação na oficina</a>.
        </span>
      ) : (
        "Nenhuma questão corresponde a esses filtros."
      )}
    </p>
  );
}
