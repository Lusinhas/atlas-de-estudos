import type { Institution, Listing } from "~/features/practice/transport";
import { AtlasIcon } from "~/ui/elements";
import {
  Banner,
  caption,
  examLink,
  Frame,
  formatCount,
  Pages,
  Row,
  SectionTitle,
} from "~/ui/practice";
import type { Exam } from "./booklet";
import { Filters } from "./filters";

export function Exams({
  url,
  listing,
  boards,
}: {
  url: URL;
  listing: Listing<Exam>;
  boards: { items: Institution[] };
}) {
  return (
    <Frame label="Provas">
      <Banner
        title="Arquivo de provas"
        art="exams.webp"
        eyebrow="Vestibulares"
        description="Consulte cadernos e gabaritos de cada edição do vestibular."
      >
        <div className="actions">
          <a className="button" href="/simulados">
            Explorar simulados <AtlasIcon name="arrow" size={16} />
          </a>
        </div>
      </Banner>
      <Filters url={url} boards={boards.items} />
      <Results url={url} listing={listing} />
    </Frame>
  );
}

function Results({ url, listing }: { url: URL; listing: Listing<Exam> }) {
  const total = listing.total;

  return (
    <section className="pr-results" data-catalog-results tabIndex={-1}>
      <SectionTitle>
        {formatCount(total)} {total === 1 ? "caderno" : "cadernos"}
      </SectionTitle>
      <ul aria-label="Cadernos de prova" className="list pr-list">
        {listing.items.map((exam) => (
          <Row
            key={exam.id}
            href={examLink(exam)}
            title={caption(exam.booklet) || exam.title}
            action="Abrir caderno"
            items={[exam.institution.shortName, exam.year, exam.phase]}
          >
            <p>
              {exam.questionCount ?? 0}{" "}
              {exam.questionCount === 1 ? "questão" : "questões"}
            </p>
          </Row>
        ))}
      </ul>
      {!listing.items.length && (
        <p className="pr-catalog-notice" role="status">
          <AtlasIcon name="search" size={20} />
          Nenhum caderno encontrado para essa seleção.
        </p>
      )}
      <Pages url={url} {...listing} />
    </section>
  );
}
