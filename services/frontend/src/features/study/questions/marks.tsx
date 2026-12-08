import { RichText } from "~/ui/content";
import { PenMark } from "~/ui/practice";
import type { Score } from "./model";

export type Result = Score["items"][number];

interface Props {
  result: Result;
  answer?: string;
}

export function Response({ result, answer }: Props) {
  const { correct, explanation } = result;
  const steps = typeof explanation === "string" ? explanation : explanation?.steps;

  return (
    <div
      className="st-response"
      data-grade={String(correct)}
      role="status"
      tabIndex={-1}
    >
      <i aria-hidden="true">
        <PenMark kind={correct ? "right" : "cross"} />
      </i>
      <div>
        <strong>{correct ? "Resposta correta" : "Resposta incorreta"}</strong>
        <p>
          {answer ? `Você marcou ${answer.toUpperCase()}.` : "Questão sem resposta."}
        </p>
      </div>
      {result.answer && (
        <span className="st-response-key">
          Gabarito <b>{result.answer.toUpperCase()}</b>
        </span>
      )}
      {steps && (
        <div className="st-response-why">
          <RichText value={steps} />
        </div>
      )}
    </div>
  );
}
