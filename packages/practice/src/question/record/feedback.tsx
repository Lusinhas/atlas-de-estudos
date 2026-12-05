import type { Question } from "../../data";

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
  const correctCodes = q.metadata?.transcription?.correctAssertionCodes;
  const key =
    numeric && correctCodes?.length
      ? `${correctCodes.join(" + ")} = ${Number.parseInt(q.answer ?? "", 10)}`
      : q.answer;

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
