import type { Institution, Listing } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon, Icon } from "~/ui/elements";
import {
  Banner,
  caption,
  examLink,
  Field,
  Frame,
  formatCount,
  Pages,
  Row,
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
        description="Consulte cadernos e gabaritos de cada edição do vestibular."
      />
      <form
        action="/provas"
        className="pr-form pr-archive"
        data-catalog-filter
        data-filters
      >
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
            <button type="submit" className="pr-button primary">
              Procurar provas
            </button>
            <a
              href="/provas"
              className="pr-button"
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
      </form>
      <div className="pr-collection pr-exam-collection">
        <a className="pr-sim-shortcut" href="/simulados">
          <AtlasIcon name="compass" size={25} />
          <span>Explorar simulados</span>
          <Icon name="arrow" size={17} />
        </a>
        <section
          className="pr-archive-results pr-library-results"
          data-catalog-results
          tabIndex={-1}
        >
          <header className="pr-section pr-archive-heading">
            <h2>
              {formatCount(listing.total)}{" "}
              {listing.total === 1 ? "caderno" : "cadernos"}
            </h2>
          </header>
          <ul aria-label="Cadernos de prova" className="pr-list">
            {listing.items.map((exam) => (
              <Row
                key={exam.id}
                href={examLink(exam)}
                title={caption(exam.booklet) || exam.title}
                action="Abrir caderno"
                items={[exam.institution.shortName, exam.year, exam.phase]}
              >
                <p className="pr-question-count">
                  {exam.questionCount ?? 0}{" "}
                  {exam.questionCount === 1 ? "questão" : "questões"}
                </p>
              </Row>
            ))}
          </ul>
          {!listing.items.length && (
            <p className="pr-catalog-notice" role="status">
              Nenhum caderno encontrado para essa seleção.
            </p>
          )}
          <Pages url={url} {...listing} />
        </section>
      </div>
    </Frame>
  );
}
