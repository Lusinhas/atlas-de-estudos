import type { Exam } from "~/features/exams/booklet";
import { Row, range } from "~/features/practice/layout";
import type { Institution, Listing } from "~/features/practice/transport";
import { AtlasIcon } from "~/ui/elements";
import {
  Banner,
  caption,
  examLink,
  Frame,
  formatCount,
  Pages,
  SectionTitle,
} from "~/ui/practice";
import { Filters } from "./filters";

interface Props {
  url: URL;
  listing: Listing<Exam>;
  boards: { items: Institution[] };
}

export function Exams({ url, listing, boards }: Props) {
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
    <section className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={range(listing)}>
        {formatCount(total)} {total === 1 ? "caderno" : "cadernos"}
      </SectionTitle>
      <ul aria-label="Cadernos de prova" className="pr-list">
        {listing.items.map((exam) => (
          <Row
            key={exam.id}
            href={examLink(exam)}
            title={caption(exam.booklet) || exam.title}
            action="Abrir caderno"
            facts={[exam.institution.shortName, exam.year, exam.phase, size(exam)]}
          />
        ))}
      </ul>
      {!listing.items.length && (
        <p className="pr-catalog-notice" role="status">
          <AtlasIcon name="search" size={32} />
          Nenhum caderno encontrado para essa seleção.
        </p>
      )}
      <Pages url={url} {...listing} />
    </section>
  );
}

function size({ questionCount = 0 }: Exam) {
  const noun = questionCount === 1 ? "questão" : "questões";

  return `${formatCount(questionCount)} ${noun}`;
}
