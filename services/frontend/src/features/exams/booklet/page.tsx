import type { Listing } from "~/features/practice/transport";
import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { bookletName, examTitle, Frame, formatCount, Head } from "~/ui/practice";
import type { Exam } from "./exam";
import { Questions } from "./questions";
import { Summary } from "./rail";

interface BookProps {
  url: URL;
  exam: Exam;
  questions: Listing<Question>;
}

export function Book({ url, exam, questions }: BookProps) {
  const title = examTitle(exam);
  const first = questions.items[0];
  const total = questions.total;

  return (
    <Frame trail={[{ label: "Arquivo de provas", href: "/provas" }, { label: title }]}>
      <Head
        title={title}
        meta={[
          `Caderno: ${bookletName(exam)}`,
          exam.phase && `Fase: ${exam.phase}`,
          `Questões: ${available(exam, total)}`,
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
        <Summary exam={exam} />
      </div>
    </Frame>
  );
}

function available(exam: Exam, total: number) {
  const original = Number(exam.metadata?.totalOriginal ?? total);
  const count = formatCount(total);

  return original > total ? `${count} de ${formatCount(original)}` : count;
}
