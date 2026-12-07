import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { AtlasIcon } from "~/ui/elements";
import {
  Badge,
  Banner,
  caption,
  Frame,
  formatCount,
  Meta,
  Pages,
  Row,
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
      <div className="pr-results" data-catalog-results tabIndex={-1}>
        <SectionTitle>
          {listing.total === 1
            ? "1 questão encontrada"
            : `${formatCount(listing.total)} questões encontradas`}
        </SectionTitle>
        <ul className="list pr-list" aria-label="Questões disponíveis">
          {listing.items.map((q) => (
            <Row
              key={q.id}
              href={`/questoes/${q.id}`}
              items={[
                [q.exam.institution.shortName, q.exam.year].join(" "),
                q.exam.phase,
                `Questão ${q.code ?? q.number}`,
              ]}
              title={q.topic?.name || q.title || `Questão ${q.number}`}
              action="Resolver"
            >
              <Meta
                items={[
                  q.difficulty && <Badge key="difficulty" value={q.difficulty} />,
                  q.subject?.name,
                  caption(q.kind),
                  q.hasSolution && "Com resolução",
                ]}
              />
            </Row>
          ))}
        </ul>
        {!listing.items.length && (
          <p className="pr-catalog-notice" role="status">
            <AtlasIcon name="search" size={20} />
            {workshop ? (
              <span>
                Consulte as <a href={workshop}>propostas de redação na oficina</a>.
              </span>
            ) : (
              "Nenhuma questão corresponde a esses filtros."
            )}
          </p>
        )}
        <Pages url={url} {...listing} />
      </div>
    </Frame>
  );
}
