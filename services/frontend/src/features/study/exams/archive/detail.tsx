import { Button, Page, Section } from "../../../../ui/styles";
import { caption, entries, firstText, integer, object, src } from "../../data";
import { Pagination, Results, Status } from "../../ui";
import { useEdition } from "./edition";

export function Exam() {
  const { source, data, current, missing, lookup } = useEdition();
  const collection = data.questions ?? current.questions;
  const page = object(collection);
  const questions = entries(page.items ?? collection);
  const count = integer(page.total, questions.length);
  const label = count === 1 ? "questão neste caderno" : "questões neste caderno";
  const title = missing
    ? "Caderno não encontrado"
    : firstText(current.booklet, current.title, caption(current), "Prova");
  const pdf = src(current.pdfUrl ?? current.sourceUrl ?? object(current.pdf).url);
  const answerKey = src(
    current.answerUrl ??
      current.answerKeyUrl ??
      current.answersUrl ??
      object(current.answerKey).url,
  );

  return (
    <Page
      title={title}
      description={firstText(current.description, caption(current))}
      back={{ href: "/provas", label: "Arquivo de provas" }}
    >
      <Status
        source={lookup ?? source}
        empty={missing ? "Caderno não encontrado nesta edição." : undefined}
      />
      {source.data && !missing ? (
        <>
          {pdf || answerKey ? (
            <div className="study-adjacent">
              {pdf ? (
                <Button href={pdf} variant="secondary">
                  Abrir caderno da prova
                </Button>
              ) : null}
              {answerKey ? (
                <Button href={answerKey} variant="secondary">
                  Consultar gabarito
                </Button>
              ) : null}
            </div>
          ) : null}
          <Section title={`${count} ${label}`}>
            {questions.length ? (
              <>
                <Results type="question" items={questions} />
                <Pagination data={page} />
              </>
            ) : (
              <p className="study-notice">
                Ainda não há questões publicadas para esta prova.
              </p>
            )}
          </Section>
        </>
      ) : null}
    </Page>
  );
}
