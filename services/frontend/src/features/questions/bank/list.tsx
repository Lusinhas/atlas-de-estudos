import { Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { AtlasIcon } from "~/ui/elements";
import {
  Badge,
  Banner,
  caption,
  Frame,
  formatCount,
  Pages,
  SectionTitle,
} from "~/ui/practice";
import { Filters } from "./filters";
import { questionSelection } from "./selection";

export function Bank({ url, listing }: { url: URL; listing: Listing<Question> }) {
  const { filters, workshop } = questionSelection(url);

  return (
    <Frame label="Questões">
      <Banner
        title="Banco de questões"
        eyebrow="Vestibulares comentados"
        description="Resolva questões de vestibular e acompanhe seu raciocínio."
        art="questions.webp"
      />
      <Filters url={filters} facets={listing.facets ?? {}} />
      <div className="pr-panel" data-catalog-results tabIndex={-1}>
        <SectionTitle detail={range(listing)}>{heading(listing.total)}</SectionTitle>
        <ul className="pr-list" aria-label="Questões disponíveis">
          {listing.items.map((q) => (
            <Item key={q.id} q={q} />
          ))}
        </ul>
        {!listing.items.length && <Empty workshop={workshop} />}
        <Pages url={url} {...listing} />
      </div>
    </Frame>
  );
}

function heading(total: number) {
  return total === 1
    ? "1 questão encontrada"
    : `${formatCount(total)} questões encontradas`;
}

function Item({ q }: { q: Question }) {
  return (
    <Row
      href={`/questoes/${q.id}`}
      title={q.topic?.name || q.title || `Questão ${q.number}`}
      action="Resolver"
      facts={[
        [q.exam.institution.shortName, q.exam.year].join(" "),
        q.exam.phase,
        `Questão ${q.code ?? q.number}`,
        q.subject?.name,
        caption(q.kind),
        q.difficulty && <Badge key="difficulty" value={q.difficulty} />,
        q.hasSolution && "Com resolução",
      ]}
    />
  );
}

function Empty({ workshop }: { workshop?: string }) {
  return (
    <p className="pr-catalog-notice" role="status">
      <AtlasIcon name="search" size={32} />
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
