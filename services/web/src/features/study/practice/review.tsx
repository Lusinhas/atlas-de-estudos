import { Button } from "../../../ui/styles";
import { ErrorCause } from "../../personal";
import {
  entries,
  firstText,
  identifier,
  object,
  type RecordData,
  route,
  useResource,
  withSearch,
} from "../data";

export function Review({
  question,
  title,
  href,
  owner,
}: {
  question: RecordData;
  title: string;
  href: string;
  owner: string;
}) {
  const id = identifier(question.id);
  const subject = object(question.subject);
  const subjectId = firstText(
    subject.slug,
    identifier(subject.id),
    identifier(question.subjectId),
  );
  const query = new URLSearchParams({ assuntos: subjectId });
  const source = useResource(subjectId ? withSearch("/questoes", query) : "");
  const candidate = entries(source.data?.items).find(
    (row) => identifier(row.id) !== id && route("question", row),
  );
  const next = candidate && route("question", candidate);

  return id ? (
    <section className="study-reader" aria-label="Revisar esta resposta">
      <ErrorCause
        id={id}
        title={title}
        href={href}
        subject={firstText(subject.name, subject.title)}
        subjectId={subjectId || undefined}
        expectedOwner={owner}
      />
      {next ? (
        <div className="study-adjacent">
          <Button href={next} variant="secondary">
            Praticar outra questão deste assunto
          </Button>
        </div>
      ) : null}
    </section>
  ) : null;
}
