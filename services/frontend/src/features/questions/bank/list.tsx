import { BoxHead, Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { listLink, rowAnchor } from "~/features/questions/sheet";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
import { caption, Frame, formatCount, Head, Pages } from "~/ui/practice";
import { padded } from "~/ui/question";
import { Filters } from "./filters";
import { questionSelection } from "./selection";

export function Bank({ url, listing }: { url: URL; listing: Listing<Question> }) {
  const { filters, workshop } = questionSelection(url);
  const facets = listing.facets ?? {};
  const found = heading(listing.total);

  return (
    <Frame>
      <Head
        cover="question"
        title="Banco de questões"
        description="Questões de vestibular por banca, ano, área e assunto."
        meta={summary(facets)}
        actions={
          <a className="button primary" href="/simulados">
            <Icon name="clock" size={16} />
            Montar simulado
          </a>
        }
      />
      <Filters url={filters} facets={facets} total={found} />
      <div className="pr-panel" data-catalog-results tabIndex={-1}>
        <BoxHead title={found} meta={[range(listing)]} />
        {!listing.items.length && (
          <Missing workshop={workshop} stocked={!!facets.institutions?.length} />
        )}
        <ul className="pr-list" aria-label="Questões disponíveis">
          {listing.items.map((q) => (
            <Item key={q.id} q={q} scope={url.search.slice(1)} page={listing.page} />
          ))}
        </ul>
        <Pages url={url} {...listing} />
      </div>
    </Frame>
  );
}

function summary(facets: NonNullable<Listing<Question>["facets"]>) {
  const boards = facets.institutions?.length ?? 0;
  const years = (facets.years ?? []).map((item) => Number(item.year)).sort();
  const span = years.length > 1 ? `${years[0]}–${years.at(-1)}` : years[0];

  return [boards > 0 && `Bancas: ${formatCount(boards)}`, !!span && `Anos: ${span}`];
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

function Missing({ workshop, stocked }: { workshop?: string; stocked: boolean }) {
  if (workshop) {
    return (
      <EmptyState status icon="edit" title="As questões de redação ficam na oficina">
        Consulte as <a href={workshop}>propostas de redação na oficina</a>.
      </EmptyState>
    );
  }

  if (!stocked) {
    return (
      <EmptyState status icon="question" title="Nenhuma questão publicada">
        As questões aparecem aqui assim que forem publicadas.
      </EmptyState>
    );
  }

  return (
    <EmptyState status icon="question" title="Nenhuma questão encontrada">
      Tente outro termo ou remova um filtro.
    </EmptyState>
  );
}
