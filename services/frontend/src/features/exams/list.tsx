import type { Institution, Listing } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import {
  Banner,
  caption,
  examLink,
  Field,
  Frame,
  formatCount,
  Pages,
  Row,
  SectionTitle,
} from "~/ui/practice";
import type { Exam } from "./booklet";
import { Institutions } from "./institutions";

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
      <form
        action="/provas"
        className="window pr-form pr-archive"
        data-catalog-filter
        data-filters
      >
        <div className="window-body">
          <Institutions url={url} items={boards.items} />
          <div className="pr-fields">
            <Field
              name="busca"
              label="Pesquisar"
              initial={url.searchParams.get("busca")}
              placeholder="Título, edição ou caderno"
            />
            <Field
              label="Ano"
              name="anos"
              placeholder="Todos os anos"
              initial={url.searchParams.get("anos")}
            />
            <div className="pr-actions">
              <button type="submit" className="button primary">
                Procurar provas
              </button>
              <a
                href="/provas"
                className="button quiet"
                data-clear={clearState(url.searchParams, [
                  "busca",
                  "anos",
                  "instituicoes",
                ])}
              >
                Limpar filtros
              </a>
            </div>
          </div>
        </div>
      </form>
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
