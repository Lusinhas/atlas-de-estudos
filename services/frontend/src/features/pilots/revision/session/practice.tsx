import type { QuestionDetailDto } from "@atlas/core";
import { type ReviewTask, recordReview } from "@atlas/notebook";
import { useState } from "react";
import { useOperation } from "@/application/data/controls";
import { Button, OperationNotice } from "@/ui";
import { Material } from "@/ui/material";
import { FigurePreview, QuestionFigureExam } from "@/ui/material/media/frame";
import { questionStatement } from "@/ui/material/statements";
import { Option } from "../../../practice/evaluation";
import { grade, guideFor, scoreOf } from "../../../practice/grading";
import { Commentary } from "../../../practice/question/commentary";
import { SumChoices, selectedSum, summation } from "../../../practice/summation";

interface Props {
  task: ReviewTask;
  question: QuestionDetailDto;
  index: number;
  count: number;
  next(): void;
}

export function Practice({ task, question, index, count, next }: Props) {
  const [draft, choose] = useState("");
  const [saved, save] = useState(false);
  const operation = useOperation();
  const sum = summation(question);
  const choice = sum ? selectedSum(draft, sum.codes) : draft;
  const verdict = grade(guideFor(question, sum?.key), choice);

  const canSubmit = !saved && !operation.busy && Boolean(choice);

  async function submit() {
    if (!canSubmit) {
      return;
    }

    await recordReview(task, choice, scoreOf(verdict));
    save(true);
  }

  return (
    <QuestionFigureExam value={question.exam}>
      <h3>
        Questão {index + 1} de {count} · {question.exam.institution.shortName}{" "}
        {question.exam.year}
      </h3>
      {question.context && (
        <Material blocks={question.context} assets={question.assets} support />
      )}
      <div className="promptSubitems">
        <FigurePreview value>
          <Material
            blocks={sum?.lead ?? questionStatement(question)}
            assets={question.assets}
            support
          />
        </FigurePreview>
      </div>
      {sum ? (
        <SumChoices
          sum={sum}
          assets={question.assets}
          value={choice}
          change={choose}
          busy={saved || operation.busy}
          writing=""
        />
      ) : (
        <fieldset className="choices" disabled={saved || operation.busy}>
          <legend>Escolha uma alternativa</legend>
          {question.choices.map((option) => (
            <Option
              key={option.id}
              option={option}
              assets={question.assets}
              selected={choice}
              choose={choose}
              verdict={saved ? verdict : undefined}
            />
          ))}
        </fieldset>
      )}
      {saved ? (
        <>
          <p role="status">
            {verdict.outcome === "correct" ? "Você acertou." : "Reveja a resolução."}
          </p>
          <Commentary item={question} />
          <Button onClick={next}>
            {index + 1 === count ? "Concluir sessão" : "Próxima questão"}
          </Button>
        </>
      ) : (
        <Button disabled={!canSubmit} onClick={() => operation.run(submit)}>
          Registrar primeira tentativa
        </Button>
      )}
      <OperationNotice message={operation.message} />
    </QuestionFigureExam>
  );
}
