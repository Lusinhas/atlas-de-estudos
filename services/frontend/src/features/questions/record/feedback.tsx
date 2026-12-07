import { answerKey } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { AtlasIcon } from "~/ui/elements";

const tones = { true: "success", false: "danger", null: "" };
const titles = {
  true: "Resposta correta",
  false: "Resposta incorreta",
  null: "Resposta registrada",
};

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
  const grade = String(result?.correct ?? null) as keyof typeof tones;

  return (
    <div role="status">
      {unavailable && (
        <p className="notice warning">
          Não foi possível consultar a resposta anterior.
        </p>
      )}
      {result && (
        <div className="pr-answer-reveal">
          <div>
            <div className={`notice pr-response ${tones[grade]}`} data-grade={grade}>
              <i>
                <AtlasIcon name={grade === "false" ? "close" : "check"} size={16} />
              </i>
              <div>
                <strong>{titles[grade]}</strong>
                <p>
                  {hasKey
                    ? `Você marcou ${result.value}.`
                    : "Sua resposta foi registrada."}
                </p>
              </div>
              {key && (
                <span className="pr-response-key">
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
