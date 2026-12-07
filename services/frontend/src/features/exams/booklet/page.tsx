import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { caption, Frame, formatCount, Head } from "~/ui/practice";
import type { Exam } from "./exam";
import { Questions } from "./questions";
import { Summary } from "./rail";

interface BookProps {
  url: URL;
  exam: Exam;
  questions: Listing<Question>;
}

export function Book({ url, exam, questions }: BookProps) {
  const title = caption(exam.booklet) || exam.title;
  const first = questions.items[0];
  const total = questions.total;

  return (
    <Frame trail={[{ label: "Arquivo de provas", href: "/provas" }, { label: title }]}>
      <Head
        title={title}
        meta={[
          exam.institution.shortName,
          exam.year,
          exam.phase,
          `${formatCount(total)} ${total === 1 ? "questão" : "questões"}`,
        ]}
        actions={
          first && (
            <a
              className="button primary"
              href={`/questoes/${first.id}?${new URLSearchParams({ caderno: exam.id })}`}
            >
              Resolver em sequência
              <Icon name="arrow" size={16} />
            </a>
          )
        }
      />
      <div className="pr-detail">
        <Questions url={url} exam={exam} questions={questions} />
        <Summary exam={exam} questions={questions} />
      </div>
    </Frame>
  );
}
