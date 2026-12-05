import { answerKey } from "~/features/practice/question/answer/grading";
import type { Question } from "~/features/practice/question/reader";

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
  const key = answerKey(q);

  return (
    <div role="status">
      {error}
      {result && (
        <div className="pr-response">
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
          {hasKey && key && (
            <>
              Gabarito <b>{key}</b>
            </>
          )}
        </div>
      )}
    </div>
  );
}
