import type { Exam } from "~/features/exams/booklet";
import { BoxHead, Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
import {
  bookletName,
  examLink,
  examTitle,
  Frame,
  formatCount,
  Head,
  Pages,
} from "~/ui/practice";
import { Filters } from "./filters";

export function Exams({ url, listing }: { url: URL; listing: Listing<Exam> }) {
  const facets = listing.facets ?? {};
  const count = facets.institutions?.length ?? 0;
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
      <Filters url={url} facets={facets} total={found} />
      <Results url={url} listing={listing} found={found} archived={count > 0} />
    </Frame>
  );
}

interface ResultsProps {
  url: URL;
  listing: Listing<Exam>;
  found: string;
  archived: boolean;
}

function Results({ url, listing, found, archived }: ResultsProps) {
  return (
    <section className="pr-panel" data-catalog-results tabIndex={-1}>
      <BoxHead title={found} meta={[range(listing)]} />
      {!listing.items.length && <Missing archived={archived} />}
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
      <Pages url={url} {...listing} />
    </section>
  );
}

function Missing({ archived }: { archived: boolean }) {
  if (!archived) {
    return (
      <EmptyState status icon="exam" title="Nenhuma prova publicada">
        Os cadernos aparecem aqui assim que forem publicados.
      </EmptyState>
    );
  }

  return (
    <EmptyState status icon="exam" title="Nenhuma prova encontrada">
      Tente outro termo ou remova um filtro.
    </EmptyState>
  );
}

function amount(total: number) {
  return `${formatCount(total)} ${total === 1 ? "prova" : "provas"}`;
}

function size({ questionCount = 0 }: Exam) {
  const noun = questionCount === 1 ? "questão" : "questões";

  return `${formatCount(questionCount)} ${noun}`;
}
