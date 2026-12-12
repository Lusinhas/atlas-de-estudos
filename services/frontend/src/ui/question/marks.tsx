import type { ReactNode } from "react";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements/icons";
import type { Result } from "./model";

const strokes = {
  wrong: {
    box: "0 0 46 44",
    path:
      "M23 3.5c10.6-.4 19 7.3 19 18.2 0 10.2-8.3 18.6-19 18.8C11.8 40.7 3.6 32.6 " +
      "3.5 22 3.4 11.6 11.4 4 22.2 4.4c3 .1 5.6.8 8 2",
  },
  right: {
    box: "0 0 30 26",
    path: "M3 14.5c2.6 1.9 4.9 4.4 7 7.5 3.7-7.6 9-13.9 16-18.5",
  },
  cross: {
    box: "0 0 28 28",
    path: "M5 5.5c6 5.4 11.6 11 17.5 17M22.5 5c-5.6 5.6-11.3 11.4-17 17.5",
  },
} as const;

export type Mark = keyof typeof strokes;

export function PenMark({ kind }: { kind: Mark }) {
  const { box, path } = strokes[kind];

  return (
    <svg
      className="question-pen"
      data-kind={kind}
      viewBox={box}
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} pathLength={1} />
    </svg>
  );
}

export function QuestionResponse({
  result,
  answer,
}: {
  result: Result;
  answer?: string;
}) {
  const { correct, explanation } = result;
  const steps = typeof explanation === "string" ? explanation : explanation?.steps;

  return (
    <div
      className="question-response"
      data-grade={String(correct)}
      role="status"
      tabIndex={-1}
    >
      <div className="question-response-summary graph-paper">
        <i aria-hidden="true">
          <PenMark kind={correct ? "right" : "cross"} />
        </i>
        <div>
          <strong>{correct ? "Resposta correta" : "Resposta incorreta"}</strong>
          <p>
            {answer ? `Você marcou ${answer.toUpperCase()}.` : "Questão sem resposta."}
          </p>
        </div>
      </div>
      {steps && (
        <div className="question-response-why">
          <RichText value={steps} />
        </div>
      )}
    </div>
  );
}

export function AnswerKey({
  title,
  length,
  children,
}: {
  title: string;
  length: number;
  children: ReactNode;
}) {
  return (
    <div className="answer-key graph-paper" data-short={length <= 64 || undefined}>
      <h3>
        <Icon name="check" size={24} />
        {title}
      </h3>
      {children}
    </div>
  );
}
