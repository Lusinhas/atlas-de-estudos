import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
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
        description="Resolva questões de vestibular e acompanhe seu raciocínio."
        art="questions.webp"
      />
      <div className="pr-collection pr-bank">
        <Filters url={filters} facets={listing.facets ?? {}} />
        <div className="pr-library-results" data-catalog-results tabIndex={-1}>
          <SectionTitle>
            {listing.total === 1
              ? "1 questão encontrada"
              : `${formatCount(listing.total)} questões encontradas`}
          </SectionTitle>
          <ul className="pr-list" aria-label="Questões disponíveis">
            {listing.items.map((q) => (
              <Row
                key={q.id}
                href={`/questoes/${q.id}`}
                items={[
                  [q.exam.institution.shortName, q.exam.year].join(" "),
                  q.exam.phase,
                  `Questão ${q.code ?? q.number}`,
                  <Badge key="difficulty" value={q.difficulty} />,
                ]}
                title={q.topic?.name || q.title || `Questão ${q.number}`}
                action="Resolver"
              >
                <Meta
                  items={[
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
              {workshop ? (
                <>
                  Consulte as <a href={workshop}>propostas de redação na oficina</a>.
                </>
              ) : (
                "Nenhuma questão corresponde a esses filtros."
              )}
            </p>
          )}
          <Pages url={url} {...listing} />
        </div>
      </div>
    </Frame>
  );
}
