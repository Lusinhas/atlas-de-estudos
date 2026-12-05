import { answerKey } from "~/features/practice/question/answer/grading";
import type { Question } from "~/features/practice/question/reader";
import { Icon } from "~/ui/elements";

export function Feedback({
  question: q,
  numeric,
  result,
  error,
}: {
  question: Question;
  numeric: boolean;
  result: { correct: boolean | null; value: string } | null;
  error: string;
}) {
  const hasKey = numeric || !!q.choices?.length;
  const [terms, total] = answerKey(q)?.split(" = ") ?? [];
  const grade = result?.correct;

  return (
    <div role="status">
      {error}
      {result && (
        <div className="pr-response" data-grade={String(grade)}>
          <i>
            <Icon name={grade === false ? "close" : "check"} size={18} />
          </i>
          <div>
            <strong>
              {result.correct === null
                ? "Resposta registrada"
                : result.correct
                  ? "Resposta correta"
                  : "Resposta incorreta"}
            </strong>
            <p>
              {hasKey ? `Você marcou ${result.value}.` : "Sua resposta foi registrada."}
            </p>
          </div>
          {hasKey && terms && (
            <span>
              Gabarito{" "}
              <span>
                {total && `${terms} = `}
                <b>{total ?? terms}</b>
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
