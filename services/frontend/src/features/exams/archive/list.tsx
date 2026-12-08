import type { Exam } from "~/features/exams/booklet";
import { Row, range } from "~/features/practice/layout";
import type { Institution, Listing } from "~/features/practice/transport";
import { Icon } from "~/ui/elements";
import {
  bookletName,
  examLink,
  examTitle,
  Frame,
  formatCount,
  Head,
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
  const count = boards.items.length;
  const found = amount(listing.total);

  return (
    <Frame>
      <Head
        title="Arquivo de provas"
        description="Consulte cadernos e gabaritos de cada edição do vestibular."
        meta={[count && `Bancas: ${formatCount(count)}`]}
        actions={
          <a className="button primary" href="/simulados">
            <Icon name="clock" size={16} />
            Montar simulado
          </a>
        }
      />
      <Filters url={url} boards={boards.items} total={found} />
      <Results url={url} listing={listing} found={found} />
    </Frame>
  );
}

interface ResultsProps {
  url: URL;
  listing: Listing<Exam>;
  found: string;
}

function Results({ url, listing, found }: ResultsProps) {
  return (
    <section className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={range(listing)}>{found}</SectionTitle>
      <ul aria-label="Cadernos de prova" className="pr-list">
        {listing.items.map((exam) => (
          <Row
            key={exam.id}
            href={examLink(exam)}
            title={examTitle(exam)}
            action="Abrir caderno"
            facts={[bookletName(exam), exam.phase, size(exam)]}
          />
        ))}
      </ul>
      {!listing.items.length && (
        <p className="pr-catalog-notice" role="status">
          <Icon name="search" size={32} />
          Nenhuma prova encontrada para essa seleção.
        </p>
      )}
      <Pages url={url} {...listing} />
    </section>
  );
}

function amount(total: number) {
  return `${formatCount(total)} ${total === 1 ? "prova" : "provas"}`;
}

function size({ questionCount = 0 }: Exam) {
  const noun = questionCount === 1 ? "questão" : "questões";

  return `${formatCount(questionCount)} ${noun}`;
}
