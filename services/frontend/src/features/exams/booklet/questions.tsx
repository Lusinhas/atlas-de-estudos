import { Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { Prose } from "~/ui/content/prose";
import { Badge, caption, Pages, SectionTitle, snippet } from "~/ui/practice";
import type { Exam } from "./exam";

interface Props {
  url: URL;
  exam: Exam;
  questions: Listing<Question>;
}

export function Questions({ url, exam, questions }: Props) {
  const total = questions.total;
  const original = Number(exam.metadata?.totalOriginal ?? total);
  const partial = original > total;
  const context = new URLSearchParams({ caderno: exam.id });

  return (
    <div className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle
        detail={
          partial ? `${total} de ${original} questões disponíveis` : range(questions)
        }
      >
        {partial
          ? "Questões deste caderno"
          : `${total} ${total === 1 ? "questão" : "questões"} neste caderno`}
      </SectionTitle>
      {!total && (
        <p className="pr-catalog-notice">
          As questões deste caderno ainda não foram individualizadas.
        </p>
      )}
      <ul className="pr-list" aria-label="Questões do caderno">
        {questions.items.map((q) => (
          <Item key={q.id} q={q} href={`/questoes/${q.id}?${context}`} />
        ))}
      </ul>
      <Pages url={url} {...questions} />
    </div>
  );
}

function Item({ q, href }: { q: Question; href: string }) {
  const label = `Questão ${q.code ?? q.number}`;
  const preview = snippet(q.statementPreview ?? "");
  const title = preview ? (
    <>
      <span className="visually-hidden">{label}. </span>
      <Prose compact="preview" text={preview} />
    </>
  ) : (
    label
  );

  return (
    <Row
      href={href}
      marker={String(q.code ?? q.number).padStart(2, "0")}
      title={title}
      action="Resolver"
      facts={[
        q.subject?.name,
        caption(q.kind),
        q.difficulty && <Badge key="difficulty" value={q.difficulty} />,
      ]}
    />
  );
}
