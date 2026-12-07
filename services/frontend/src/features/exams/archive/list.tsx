import type { Exam } from "~/features/exams/booklet";
import { Row, range } from "~/features/practice/layout";
import type { Institution, Listing } from "~/features/practice/transport";
import { Icon } from "~/ui/elements";
import {
  appliedFilters,
  bookletName,
  Chips,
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
      <Filters url={url} boards={boards.items} />
      <Results url={url} listing={listing} boards={boards.items} />
    </Frame>
  );
}

interface ResultsProps {
  url: URL;
  listing: Listing<Exam>;
  boards: Institution[];
}

function Results({ url, listing, boards }: ResultsProps) {
  const total = listing.total;
  const options = boards.map((item) => ({ value: item.slug, label: item.shortName }));
  const applied = appliedFilters(url, [
    { name: "busca", label: "Busca" },
    { name: "anos", label: "Ano" },
    { name: "instituicoes", label: "Instituição", options },
  ]);

  return (
    <section className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={range(listing)}>
        {formatCount(total)} {total === 1 ? "caderno" : "cadernos"}
      </SectionTitle>
      <Chips items={applied} />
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
