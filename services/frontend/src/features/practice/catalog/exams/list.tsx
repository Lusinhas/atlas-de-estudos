import type { Label, Listing } from "~/features/practice/catalog/bank";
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
  search,
} from "~/features/practice/ui";
import { Icon } from "~/ui/elements";
import type { Exam } from "./booklet";

export function Exams({
  url,
  listing,
  boards,
}: {
  url: URL;
  listing: Listing<Exam>;
  boards: { items: Label[] };
}) {
  const selected = url.searchParams.get("instituicoes");

  return (
    <Frame label="Provas">
      <Banner
        title="Arquivo de provas"
        art="exams.webp"
        description="Consulte cadernos e gabaritos de cada edição do vestibular."
      />
      <section className="pr-boards" aria-label="Escolha uma instituição">
        <div>
          <i>
            <Icon name="exam" size={20} />
          </i>
          <div>
            <h2>Escolha uma instituição</h2>
            <p>{boards.items.length} bancas no acervo</p>
          </div>
        </div>
        <nav aria-label="Escolha uma instituição">
          {boards.items.map((item) => (
            <a
              className="pr-button"
              key={item.slug}
              aria-current={selected === item.slug ? "true" : undefined}
              href={
                selected === item.slug ? "/provas" : `/provas?instituicoes=${item.slug}`
              }
            >
              {item.shortName}
              <span aria-hidden="true">
                {selected === item.slug && <Icon name="check" size={12} />}
              </span>
            </a>
          ))}
        </nav>
      </section>
      <form action="/provas" className="pr-form pr-fields" onSubmit={search}>
        {selected && <input type="hidden" name="instituicoes" value={selected} />}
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
        <button type="submit" className="pr-button primary">
          Procurar provas
        </button>
        {url.search && (
          <a href="/provas" className="pr-button">
            Limpar filtros
          </a>
        )}
      </form>
      <SectionTitle>{formatCount(listing.total)} cadernos</SectionTitle>
      <ul aria-label="Cadernos de prova" className="pr-list">
        {listing.items.map((exam) => (
          <Row
            key={exam.id}
            href={examLink(exam)}
            title={caption(exam.booklet) || exam.title}
            action="Abrir caderno"
            items={[exam.institution.shortName, exam.year, exam.phase]}
          >
            {exam.questionCount ?? 0} questões
          </Row>
        ))}
      </ul>
      <Pages url={url} {...listing} />
      <a className="pr-button" href="/simulados">
        Explorar simulados
      </a>
    </Frame>
  );
}
