import { answerKey } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { PenMark } from "~/ui/question";

type Result = { correct: boolean | null; value: string };

interface FeedbackProps {
  question: Question;
  numeric: boolean;
  result: Result | null;
  unavailable: boolean;
}

const tones = { true: "success", false: "danger", null: "" };
const titles = {
  true: "Resposta correta",
  false: "Resposta incorreta",
  null: "Resposta registrada",
};

export function Feedback({ question: q, numeric, result, unavailable }: FeedbackProps) {
  return (
    <div role="status" className="pr-feedback">
      {unavailable && (
        <p className="notice warning">
          Não foi possível consultar a resposta anterior.
        </p>
      )}
      {result && (
        <div className="pr-answer-reveal">
          <div>
            <Verdict q={q} result={result} numeric={numeric} />
          </div>
        </div>
      )}
    </div>
  );
}

function Verdict({
  q,
  result,
  numeric,
}: {
  q: Question;
  result: Result;
  numeric: boolean;
}) {
  const grade = String(result.correct) as keyof typeof tones;
  const marked = !numeric && !!q.choices?.length;
  const keyed = numeric || marked;
  const key = marked ? undefined : answerKey(q);

  return (
    <div
      className={`pr-response question-response-summary graph-paper ${tones[grade]}`}
      data-grade={grade}
    >
      <i aria-hidden="true">
        {grade === "null" ? (
          <Icon name="check" size={16} />
        ) : (
          <PenMark kind={grade === "true" ? "right" : "cross"} />
        )}
      </i>
      <div>
        <strong>{titles[grade]}</strong>
        <p>{keyed ? `Você marcou ${result.value}.` : "Sua resposta foi registrada."}</p>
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
  );
}
