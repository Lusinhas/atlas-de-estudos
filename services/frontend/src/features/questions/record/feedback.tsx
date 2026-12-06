import { answerKey } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";

export function Feedback({
  question: q,
  numeric,
  result,
  unavailable,
}: {
  question: Question;
  numeric: boolean;
  result: { correct: boolean | null; value: string } | null;
  unavailable: boolean;
}) {
  const hasKey = numeric || !!q.choices?.length;
  const key = answerKey(q);
  const grade = result?.correct;

  return (
    <div role="status">
      {unavailable && <p>Não foi possível consultar a resposta anterior.</p>}
      {result && (
        <div className="pr-answer-reveal">
          <div>
            <div
              className="pr-response"
              data-grade={String(grade)}
              key={`${grade}:${result.value}`}
            >
              <i>
                <Icon name={grade === false ? "close" : "check"} size={18} />
              </i>
              <div>
                <strong>
                  {result.correct === null
                    ? "Resposta registrada"
                    : result.correct
                      ? "Você acertou!"
                      : "Resposta incorreta"}
                </strong>
                <p>
                  {grade === true
                    ? "Resposta salva no caderno."
                    : hasKey
                      ? `Você marcou ${result.value}.`
                      : "Sua resposta foi registrada."}
                </p>
              </div>
              {key && (
                <span>
                  Gabarito{" "}
                  <span>
                    {key.terms && `${key.terms} = `}
                    <b>{key.label}</b>
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
