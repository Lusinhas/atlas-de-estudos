import type { QuestionDetailDto } from "@atlas/core";
import { label } from "@/application/data";
import { Breadcrumb, Difficulty, Icon } from "@/ui";

export function QuestionHeader({
  item,
  sum = false,
}: {
  item: QuestionDetailDto;
  sum?: boolean;
}) {
  const { exam, subject } = item;

  return (
    <>
      <Breadcrumb
        steps={[
          ["/", "Início"],
          ["/questoes", "Banco de questões"],
        ]}
      />
      <header className="exerciseTitle">
        <h1>
          <span>Questão</span> <b>{item.number}</b>
        </h1>
        <div className="questionIdentity">
          <p className="examByline">
            {exam.institution.shortName} <span>·</span> {exam.year}
          </p>
          {exam.phase && <p className="questionPhase">{exam.phase}</p>}
          <ul className="questionFacts" aria-label="Sobre a questão">
            {subject?.name && (
              <li>
                <Icon name="book" size={15} />
                {subject.name}
              </li>
            )}
            <li>
              <Icon
                name={item.kind === "discursiva" && !sum ? "write" : "question"}
                size={15}
              />
              {sum ? "Somatória" : label(item.kind)}
            </li>
            {item.difficulty && (
              <li>
                <Difficulty value={item.difficulty} />
              </li>
            )}
          </ul>
        </div>
      </header>
    </>
  );
}
