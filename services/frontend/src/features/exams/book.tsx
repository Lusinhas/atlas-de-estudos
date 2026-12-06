import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { Prose } from "~/ui/content/prose";
import {
  Badge,
  Banner,
  caption,
  Frame,
  Outside,
  Pages,
  Row,
  SectionTitle,
  snippet,
} from "~/ui/practice";
import type { Exam } from "./booklet";

export function Book({
  url,
  exam,
  questions,
}: {
  url: URL;
  exam: Exam;
  questions: Listing<Question>;
}) {
  const total = questions.total;
  const original = Number(exam.metadata?.totalOriginal ?? total);

  return (
    <Frame label="Arquivo de provas" back="/provas">
      <Banner
        compact
        title={caption(exam.booklet) || exam.title}
        description={[exam.institution.shortName, exam.year, exam.phase]
          .filter(Boolean)
          .join(" · ")}
      />
      <div className="pr-actions pr-book-sources">
        <Outside primary href={exam.sourceUrl}>
          Abrir prova original
        </Outside>
        <Outside href={exam.answerUrl}>Consultar gabarito</Outside>
      </div>
      <div data-catalog-results tabIndex={-1}>
        <SectionTitle>
          {original > total
            ? "Questões deste caderno"
            : `${total} ${total === 1 ? "questão" : "questões"} neste caderno`}
        </SectionTitle>
        {original > total && (
          <p className="pr-count">
            {total} de {original} questões disponíveis.
          </p>
        )}
        {!total && <p>As questões deste caderno ainda não foram individualizadas.</p>}
        <ul className="pr-list pr-booklet-list" aria-label="Questões do caderno">
          {questions.items.map((q) => (
            <Row
              key={q.id}
              href={`/questoes/${q.id}?${new URLSearchParams({ caderno: exam.id })}`}
              items={[
                q.subject?.name,
                caption(q.kind),
                <Badge key="difficulty" value={q.difficulty} />,
              ]}
              title={`Questão ${q.code ?? q.number}`}
              action="Resolver"
            >
              <p>
                <Prose compact="preview" text={snippet(q.statementPreview ?? "")} />
              </p>
            </Row>
          ))}
        </ul>
        <Pages url={url} {...questions} />
      </div>
    </Frame>
  );
}
