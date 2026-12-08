import { BoxHead, Row, range } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { rowAnchor } from "~/features/questions/sheet";
import { Prose } from "~/ui/content/prose";
import { EmptyState } from "~/ui/page";
import { caption, Pages, snippet } from "~/ui/practice";
import { padded } from "~/ui/question";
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
    <div className="pr-panel pr-booklet" data-catalog-results tabIndex={-1}>
      <BoxHead
        title={
          partial
            ? "Questões deste caderno"
            : `${total} ${total === 1 ? "questão" : "questões"} neste caderno`
        }
        meta={[
          partial ? `${total} de ${original} questões disponíveis` : range(questions),
        ]}
      />
      {!total && (
        <EmptyState status icon="question" title="Questões ainda não separadas">
          As questões deste caderno ainda não foram individualizadas.
        </EmptyState>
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
      anchor={rowAnchor(q.id)}
      marker={padded(q.code ?? q.number)}
      title={title}
      action="Resolver"
      facts={[q.subject?.name, caption(q.kind), caption(q.difficulty)]}
    />
  );
}
