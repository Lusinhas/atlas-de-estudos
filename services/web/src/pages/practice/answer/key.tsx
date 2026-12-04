import type { QuestionDetailDto } from "@atlas/core";
import type { ReactNode } from "react";
import { Icon } from "@/ui";
import { Inline } from "@/ui/material";
import { KeyLetters } from "../evaluation/letters";
import { acceptedLetters, keyCondition } from "../grading";
import { summation } from "../summation/model";
import { SumExpression } from "../summation/result";

type KeyItem = Pick<QuestionDetailDto, "kind" | "answer"> &
  Partial<Pick<QuestionDetailDto, "metadata" | "choices" | "statement">>;
type Condition = ReturnType<typeof keyCondition>;

export function AnswerKey({ item }: { item: KeyItem }) {
  const { answer, kind, metadata = {}, choices, statement } = item;

  if (!answer?.trim()) {
    return null;
  }

  const sum =
    choices && statement && summation({ kind, answer, choices, statement, metadata });
  const status =
    kind === "objetiva" || sum ? keyCondition(answer, metadata) : undefined;

  if (status === "annulled") {
    return (
      <KeyFrame compact condition={status}>
        <span className="keyValue">Questão anulada</span>
      </KeyFrame>
    );
  }

  if (sum?.key) {
    return (
      <KeyFrame compact condition={status}>
        <span className="keyValue sumKeyValue">
          <SumExpression total={sum.key} codes={sum.codes} />
        </span>
      </KeyFrame>
    );
  }

  const letters = kind === "objetiva" && !sum ? acceptedLetters(answer) : [];

  return (
    <KeyFrame
      compact={letters.length > 0}
      condition={status ?? (sum ? "unavailable" : undefined)}
    >
      {letters.length ? (
        <span className="keyValue">
          {letters.length > 1 ? "Alternativas" : "Alternativa"}{" "}
          <KeyLetters letters={letters} />
        </span>
      ) : (
        <strong className="keyValue">
          <Inline text={answer} />
        </strong>
      )}
    </KeyFrame>
  );
}

function KeyFrame({
  compact,
  condition,
  children,
}: {
  compact: boolean;
  condition?: Condition;
  children: ReactNode;
}) {
  const names = {
    annulled: "Gabarito",
    disputed: "Gabarito contestado",
    unavailable: "Referência editorial",
  };

  return (
    <div
      className={compact ? "answerKey choiceKey" : "answerKey writtenKey"}
      data-condition={condition}
    >
      <span className="keyLabel">
        <Icon name={condition ? "notebook" : "check"} size={18} />
        {condition ? names[condition] : "Gabarito"}
      </span>
      {children}
    </div>
  );
}
