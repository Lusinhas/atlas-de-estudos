import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";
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
  return (
    <Frame label="Arquivo de provas" back="/provas">
      <Banner
        compact
        eyebrow="Caderno de prova"
        title={caption(exam.booklet) || exam.title}
        description={[exam.institution.shortName, exam.year, exam.phase]
          .filter(Boolean)
          .join(" · ")}
      >
        <div className="actions">
          <Outside primary href={exam.sourceUrl}>
            <AtlasIcon name="externalFile" size={16} />
            Abrir prova original
          </Outside>
          <Outside href={exam.answerUrl}>
            <AtlasIcon name="exam" size={16} />
            Consultar gabarito
          </Outside>
        </div>
      </Banner>
      <Questions url={url} exam={exam} questions={questions} />
    </Frame>
  );
}

function Questions({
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
  const partial = original > total;
  const context = new URLSearchParams({ caderno: exam.id });

  return (
    <div className="pr-results" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={partial && `${total} de ${original} questões disponíveis`}>
        {partial
          ? "Questões deste caderno"
          : `${total} ${total === 1 ? "questão" : "questões"} neste caderno`}
      </SectionTitle>
      {!total && (
        <p className="pr-catalog-notice">
          As questões deste caderno ainda não foram individualizadas.
        </p>
      )}
      <ul className="list pr-list" aria-label="Questões do caderno">
        {questions.items.map((q) => (
          <Row
            key={q.id}
            href={`/questoes/${q.id}?${context}`}
            items={[
              q.subject?.name,
              caption(q.kind),
              q.difficulty && <Badge key="difficulty" value={q.difficulty} />,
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
  );
}
